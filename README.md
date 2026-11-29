# Echo Protocol: The Last Exit

A 2D browser puzzle adventure. Plain HTML, CSS and JavaScript. No build step, no dependencies, no external assets.

## Files
- `index.html`: page structure
- `style.css`: UI, title screen, terminals, victory screen
- `game.js`: game engine, levels, puzzles, audio, hooks
- `assets/`: empty on purpose. Graphics are drawn on canvas and audio is synthesised, so nothing needs loading.
- `vercel.json`: Vercel config

## Controls
WASD / arrows move · E or Space interact · H hint (−150 pts) · J clue journal · M music

## Run locally in VS Code
1. Open the `echo-protocol` folder in VS Code.
2. Install the **Live Server** extension, right-click `index.html`, choose **Open with Live Server**.
3. No extension? Open a terminal in the folder and run `python3 -m http.server 8000`, then visit http://localhost:8000.

Double-clicking `index.html` also works. Google Fonts load online; the game falls back to system fonts offline.

## Deploy on Vercel
**Option A: dashboard**
1. Push the folder to a GitHub repository.
2. Go to vercel.com/new and import the repo.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Click Deploy.

**Option B: CLI**
    npm i -g vercel
    cd echo-protocol
    vercel --prod
Accept the defaults. When asked for a framework, choose Other.

GitHub Pages and Netlify Drop also work by uploading the folder as is.

## Hackathon mechanic hook
At the top of `game.js`, set `window.ECHO_HOOKS` or edit the `HK` object:
`onLevelStart(lv,S)`, `onUpdate(dt,S)`, `onInteract(obj,S)` (return true to swallow), `onSolve(lv,S)`.
`window.Game` exposes `S, say, clue, modal, closeM, fadeTo, win, penalty, sfx, L`.

## Solutions (spoilers)
Room 1: 162 · Room 2: 942 · Room 3: Cyan, Amber, Red, Cyan, Amber
