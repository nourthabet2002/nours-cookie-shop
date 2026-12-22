# Project Guide

## Game purpose

Nour's Cookie Shop Tycoon is a small browser game about running a cookie shop for 30 days. The player chooses a cookie variety, bake quantity, selling price, and advertising budget each day, then reviews sales, expenses, profit, and cash.

## File structure

- `index.html` contains the game interface and page structure.
- `styles.css` contains layout, visual styling, responsive behavior, and animations.
- `game.js` contains game state, shop economics, controls, reporting, and browser save handling.
- `README.md` contains the local run instructions and project notes.
- `.gitignore` excludes local `.worktrees/` directories.
- `AGENTS.md` contains project guidance for contributors and coding agents.

## Run locally

Open `index.html` in a modern web browser. The project is static and has no install or build step.

## Test

Use the **Game Tester** skill (`$game-tester`) after every modification. Run it in isolated test state so the user's browser save is preserved. Review and report findings; do not make fixes unless the user asks.

## Contribution rules

- Keep all player-facing game text in English.
- Do not add a dependency without asking the user first.
- À la fin de chaque tâche terminée et testée, fais toujours un commit avec un message clair en anglais.
- Never run `git push --force`.
- Always rerun the Game Tester skill after a modification.
