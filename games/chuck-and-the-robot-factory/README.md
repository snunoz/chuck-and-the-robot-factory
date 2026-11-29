# Chuck and the Robot Factory

**Chuck and the Robot Factory** is a self-contained HTML5 educational game that teaches C programming operators through exploration and interactive factory challenges. Guide Chuck through five procedurally generated factory sectors, solve operator problems to recover machine parts, and unlock each sector's exit.

The **core game works offline** in a modern desktop browser. It requires no account, installation, API key, or paid service.

## Play the game

1. Open `index.html` in a modern desktop browser (Chrome, Firefox, Safari, or Edge).
2. Read the sector's mini-lesson and choose **LET'S EXPLORE**.
3. Move Chuck using **WASD** or the **arrow keys**. You can tap or hold a key to move.
4. Walk onto a glowing machine part, select the missing C operator, **predict the C result**, and explain your reasoning in your own words.
5. Recover every required part and walk to the highlighted exit to unlock the next sector.

Use the **?** button to review the current lesson. Use the **↻** button to reset *all* saved progress (after confirmation).

**Controls:** Keyboard only. The game does not include on-screen directional buttons; a desktop/laptop keyboard is recommended. The layout adapts to narrower screens, but movement still requires keyboard input.

For a reliable local browser origin, you can also serve the project from the repository root:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000/games/chuck-and-the-robot-factory/`.

## Five-sector learning progression

| Sector | Area | C concepts practiced | Challenges |
| --- | --- | --- | ---: |
| 1 | The Assembly Line | Arithmetic: `+`, `-`, `*`, `/`, `%` | 5 |
| 2 | Power Management | Assignment: `=`, `+=`, `-=`, `*=`, `/=`, `%=` | 6 |
| 3 | The Counter Room | Increment/decrement: `++`, `--`, prefix and postfix | 7 |
| 4 | Quality Control | Comparison: `==`, `!=`, `>`, `<`, `>=`, `<=` | 6 |
| 5 | The Final Gate | Logical: `&&`, `\|\|`, `!` | 6 |
| **Total** | | | **30** |

Every operator challenge involves *doing* something in the factory: correct C answers recover parts, update the on-screen machine-state readout, and ultimately unlock the exit. The game includes introductory examples, explanations of mistakes, and sector recaps.

## Randomization, saving, and replay

- **Procedural mazes:** Each new sector attempt uses a randomized, connected maze. All required parts and the exit remain reachable.
- **Randomized collectibles:** Machine parts spawn on separate reachable floor tiles; they never overlap Chuck's starting tile or the exit.
- **Varied arithmetic:** The challenge objectives remain tied to their operators, but numerical values, expected results, and accompanying explanations vary between attempts. Unsolved questions are refreshed on reload; already solved items keep their values.
- **Saved progress:** Browser `localStorage` remembers unlocked and completed sectors, collected items, acquired-skills history, and the current maze and item positions. Progress is specific to the browser profile and website origin, not synced across devices.
- **Replay:** Completed sectors can be replayed with new mazes and collectible positions without erasing completion achievements. A full reset is also available.

There is no separate infinite mode: **sector replay and progress reset provide repeatable practice**.

## Offline explanation feedback

The game checks the chosen operator and predicted numerical result deterministically, then evaluates the student's written reasoning using a **lightweight offline practice heuristic**. The heuristic checks for relevant concepts, minimum explanation length, and some common minor spelling errors.

**This offline feedback is not AI** and is not a comprehensive semantic understanding system. It may accept weak explanations or reject correct paraphrases. The lesson hints and C result checks remain available without an internet connection.

## Source files

The game is implemented with HTML, CSS, and vanilla JavaScript. No frontend framework, bundler, or package installation is required.

| File | Purpose |
| --- | --- |
| `index.html` | Game page and semantic markup |
| `styles.css` | Responsive factory-inspired styling |
| `levels.js` | Five sectors and the authored operator challenges |
| `questions.js` | Generated numerical variants and question snapshots |
| `maze.js` | Randomized maze generation, valid item placement, and saved layouts |
| `controls.js` | Keyboard movement, held-key timing, and input state |
| `renderer.js` | Canvas rendering and Chuck's movement animation |
| `ui.js` | Navigation, lessons, challenges, and status panels |
| `game.js` | Core state, progression, persistence, and answer verification |
| `thumbnail.png` | Course gallery thumbnail |
| `server.mjs` / `challenges.json` | Legacy optional AI-backend files; see note below |

## Deployment and optional AI backend

**Recommended course deployment:** Serve the game's files as static assets at `games/chuck-and-the-robot-factory/`. The full gameplay and offline feedback function without a backend. GitHub Pages can host these static files.

The repository also contains an *experimental/legacy* `server.mjs` implementation for optional OpenAI-based explanation grading. **Do not treat this backend as production-ready or fully compatible with the current game.** Its static-file allowlist predates the modular scripts, and `challenges.json` contains older fixed-value challenge data rather than the current 30 randomized questions. The backend must be updated and tested against the final frontend before claiming live AI grading works. Never place an API key in frontend files or the repository.

On a static host, requests to `/api/status` can return 404; the frontend continues with the **PRACTICE CHECKER**. No live AI service is needed for the assignment's core gameplay.

## Testing and scope

The game is designed for modern desktop browsers and has been playtested for sector progression, keyboard movement, operator challenges, maze generation, collection and replay, and saved progress. The final submission should still be checked from its deployed URL for missing assets and browser console errors.

Known limitations: offline reasoning feedback is heuristic; no cloud save or student accounts; no on-screen/mobile movement controls; optional live AI integration requires a separate backend update.

**Course project:** CSC 3501 — Computer Organization and Design.
