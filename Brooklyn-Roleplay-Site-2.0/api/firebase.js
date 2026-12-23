// Troca a chave da conta de serviço do Firebase por um acesso de 1 hora (o MTA não sabe assinar RS256).
// Não guarda nada: quem chama manda a própria chave, então sem ela isto não serve pra ninguém.
const crypto = require('crypto');
const b64 = (v) => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ erro: 'POST' });
  let c = req.body || {};
  if (typeof c === 'string') { try { c = JSON.parse(c); } catch (e) { c = {}; } }
  const email = String(c.client_email || ''), chave = String(c.private_key || '');
  if (!/^[\w.-]+@[\w.-]+\.iam\.gserviceaccount\.com$/.test(email) || !chave.includes('BEGIN PRIVATE KEY')) return res.status(400).json({ erro: 'chave' });
  try {
    const t = Math.floor(Date.now() / 1000), aud = 'https://oauth2.googleapis.com/token';
    const corpo = b64({ alg: 'RS256', typ: 'JWT' }) + '.' + b64({ iss: email, scope: 'https://www.googleapis.com/auth/firebase.messaging', aud, iat: t, exp: t + 3600 });
    const jwt = corpo + '.' + crypto.createSign('RSA-SHA256').update(corpo).sign(chave, 'base64url');
    const r = await fetch(aud, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
    const j = await r.json();
    if (!j.access_token) return res.status(401).json({ erro: String(j.error || 'recusado') });
    return res.status(200).json({ token: j.access_token, dura: j.expires_in || 3600 });
  } catch (e) { return res.status(400).json({ erro: 'chave' }); }
};
