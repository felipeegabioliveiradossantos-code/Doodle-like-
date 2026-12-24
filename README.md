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

## Doodle-Like 1.2 expansion

The feature branch adds the expansion hub and saved progression (`doodle-expansion-v1`): five auto-cast combat abilities, heart/fortune cards, weighted five-tier card and chest rarities, cursed modifiers, random map events and hazards, secret chests, biome unlocks, mini-bosses, enemy evolution, multi-phase bosses, monster discovery/defeat records, achievements, rotating daily goals, daily login streak rewards, legendary weapon passives, rarity equipment bonuses, cosmetic skins, a combat-simulation training room, and the character/monster gallery.

Music and sound effects use the Web Audio API synthesizer with separate volume controls. An ElevenLabs generation attempt was made; the preview uses the procedural audio path until generated audio files can be packaged with the repository.

Run verification with `npm test`, `npm run build`, `npm run test:e2e`, and `npm audit --audit-level=low`.
