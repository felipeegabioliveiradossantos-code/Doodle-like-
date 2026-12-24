# Doodle-Like

Um roguelike 2D de sobrevivência com visual de caderno rabiscado, controles para celular e teclado.

## Rodar localmente

```bash
npm install
npm run dev
```

## Testes e build

```bash
npm test
npm run build
npm run preview

# Testes de interface no Chromium (desktop e celular)
npx playwright install chromium
npm run test:e2e
```

## Publicação de teste

O workflow em `.github/workflows/deploy.yml` executa os testes, cria a versão de produção e publica no GitHub Pages a cada atualização da branch `main`.

No GitHub, abra **Settings → Pages** e selecione **GitHub Actions** como fonte de publicação, caso ainda não esteja selecionada.

Endereço esperado depois da primeira publicação:
https://felipeegabioliveiradossantos-code.github.io/Doodle-like-/

## Código

A versão importada do jogo está em `src/components/game` e `src/lib/game`. A versão standalone anterior foi preservada em `legacy-original/`.
