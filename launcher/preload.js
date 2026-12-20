const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('bk', {
  janela: (acao) => ipcRenderer.send('janela', acao),
  abrir: (qual) => ipcRenderer.send('abrir', qual),
  cidade: () => ipcRenderer.invoke('cidade'),
  feed: () => ipcRenderer.invoke('feed'),
  imagens: (caminhos) => ipcRenderer.invoke('imagens', caminhos),
  mta: () => ipcRenderer.invoke('mta'),
  instalarMTA: () => ipcRenderer.invoke('instalar-mta'),
  aoProgressoMTA: (fn) => ipcRenderer.on('mta-progresso', (_e, d) => fn(d)),
  jogar: (fecharDepois) => ipcRenderer.invoke('jogar', fecharDepois),
  versao: () => ipcRenderer.invoke('versao'),
  instalarUpdate: () => ipcRenderer.send('instalar-update'),
  aoAtualizar: (fn) => ipcRenderer.on('update', (_e, d) => fn(d)),
});
