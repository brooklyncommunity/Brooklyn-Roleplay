# Brooklyn Launcher

App de Windows (Electron) que abre o MTA já conectado no Brooklyn RP.

- **Jogar**: acha o MTA no PC e entra direto em 191.96.78.19:22077.
- **Sem MTA?** Baixa o instalador oficial do MTA (mirror-cdn.multitheftauto.com) e abre.
- **GTA San Andreas**: o jogador precisa ter o dele. O launcher só detecta.
- **Novidades**: puxa os posts do Feed do BK Studio (pelo site).
- **Tema**: segue o tema escolhido no BK Studio (Natal, Carnaval...).
- **Atualiza sozinho** pelas Releases do GitHub.

## Lançar versão nova
1. Aumente `version` no `package.json` (ex.: 1.0.1).
2. Faça push na `main`. O GitHub Actions gera o `Brooklyn-Launcher-Setup.exe` e publica.
3. Quem já tem o launcher recebe a atualização sozinho.

Link fixo de download (sempre a versão mais nova):
https://github.com/brooklyncommunity/brooklyn-roleplay/releases/latest/download/Brooklyn-Launcher-Setup.exe
