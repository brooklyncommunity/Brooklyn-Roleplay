# App Brooklyn RP (Android) — base v0.1

App feito com Capacitor: a tela é HTML/CSS/JS (pasta `www/`) no mesmo estilo do site.

**Já tem:** início com personagens, quem está na cidade, tema do BK Studio ao vivo,
novidades do Feed, guia "como jogar pelo celular", login com a conta do jogo
(personagens, PV, tópicos) e botão Jogar.

**Jogar (por enquanto):** copia o IP do Brooklyn e abre o MobileSA. Se a pessoa não
tiver, abre a Play Store. O cliente do jogo próprio é etapa futura.

## Lançar versão nova
1. Mude `version` no `package.json` e `versionName`/`versionCode` em `android/app/build.gradle`.
2. Push na `main`. O GitHub Actions gera o APK e coloca em:
   https://github.com/brooklyncommunity/brooklyn-roleplay/releases/download/app/Brooklyn-RP.apk

## Assinatura
Sem os segredos `BK_KEYSTORE_B64` e `BK_KEYSTORE_PASS` no repositório, o APK sai
assinado com chave de teste (instala normal, mas cada versão nova pede para
desinstalar a antiga). Com a chave oficial, as atualizações instalam por cima.
