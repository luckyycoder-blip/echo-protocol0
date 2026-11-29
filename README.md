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


## Special Mechanism — Path A: The Domino Protocol

### Security Cascade Relay
In Room 2, the player can activate the Security Cascade Relay. One interaction triggers three connected gameplay systems:

1. **Power system:** restores power in the stable outcome, or causes a visible power surge in the overload outcome.
2. **Security system:** keeps the alert low in the stable outcome, or raises the alert and triggers intermittent screen interference in the overload outcome.
3. **Access system:** clears automatic Control Room access in the stable outcome, or forces a manual two-interaction door bypass in the overload outcome.

### Situation-dependent outcomes
The relay checks the player's collected evidence when activated:
- **Stable cascade:** if the player has collected the Room 1 pulse log (`p12`) from the vent and the Room 2 override clue (`c1`) from the security monitors, the relay synchronises safely.
- **Overload cascade:** if either clue is missing, the relay overloads.

### Future gameplay consequences
- The stable route keeps the Control Room core at its original five-pulse sequence.
- The overload route adds a sixth pulse (CYAN, repeating pulse 1), making the final puzzle harder.
- The overload also raises the security alert, changes the camera indicators and room visuals, and requires the player to interact with the Room 2 exit twice after solving the keypad.

This keeps the original escape-room story and all three rooms, while making an earlier evidence-collection decision affect later puzzles and access.

### How to test both outcomes
- **Stable test:** collect the pulse log from the Room 1 vent, collect the override clue from the Room 2 security monitors, then activate the Security Cascade Relay.
- **Overload test:** start a fresh run and activate the relay before collecting one or both of those clues. Solve the keypad, use the exit twice, and complete the six-pulse Control Room sequence.
