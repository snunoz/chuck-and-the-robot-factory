# Chuck and the Robot Factory

**CSC 3501 · Computer Organization and Design · Fall 2026**

An interactive HTML5 educational game that teaches **C programming operators** by controlling a robot in a factory. The five-level topic was selected in the team's approved proposal. The game makes the connection between code and computer systems explicit: integer arithmetic, updates to stored variables, counters, comparison results, and digital logic.

## Learning objective

By the end of the game, a learner should be able to **select an appropriate basic C operator, predict the integer result of a short C expression, and explain how that result controls a simulated factory mechanism**. They practice arithmetic, compound assignment, increment/decrement, comparison, and logical operators.

## How to play

1. Open `index.html` in a modern browser. No installation or account is needed.
2. Read Chuck's new skill tutorial and the hardware/factory explanation at the beginning of each sector.
3. Move with **WASD**, **arrow keys**, or the on-screen directional buttons. Walls block movement.
4. Walk onto each glowing factory part (battery, gear, key). Choose the missing C operator, **predict the numeric output**, and explain why it works.
5. Correct reasoning enables the part recovery system, updates the simulated factory state panel, and marks the relevant machine tile as activated.
6. Collect all three parts. Enter the glowing exit gate to advance to the next sector.
7. Finish all five sectors to complete the training program.

A question can be retried. The reset button clears the locally saved level unlocks. Level unlock progress uses browser localStorage.

## Level design / learning integration

| Sector | Topic | Factory application | Observable result |
|---|---|---|---|
| 1 - The Assembly Line | `+`, `-`, `*`, `/`, `%` | Calculate parts, energy and supply quantities | Calculated values power factory parts; ALU connection |
| 2 - Power Management | `=`, `+=`, `-=`, `*=`, `/=` | Update stored energy and inventory variables | Machine state panel shows updated values |
| 3 - The Counter Room | `++`, `--`, prefix vs postfix | Advance and reduce control counters | Counter changes one step or before assignment |
| 4 - Quality Control | `==`, `!=`, `>`, `<`, `>=`, `<=` | Evaluate readiness and quality checks | Conditions produce integer `1` or `0` |
| 5 - The Final Gate | `&&`, `||`, `!` | Combine conditions to activate the reactor | Boolean conditions model logic-gate behavior |

Each sector presents a lesson, three unlockable puzzles, immediate formative feedback, a simulated machine-state update and a recap. In particular, the result of a C challenge is represented on the factory dashboard and the solved mechanism on the map; it is not only an unrelated quiz gate.

## Technical architecture

- `index.html` — semantic screen layout, directions, dashboard and dialogs.
- `styles.css` — responsive industrial-themed interface.
- `game.js` — rendering, collision, levels, tutorial logic, challenge validation, state changes, feedback and progression.
- `thumbnail.png` — 800 x 450 PNG under 500 KB for the course gallery.
- `challenges.json`, `server.mjs` — **optional** local AI-feedback backend and server-side challenge answer key. They are not required to play on GitHub Pages.

The frontend uses vanilla JavaScript and Canvas (no npm packages or build step). All gameplay resources are local. Google Fonts may be requested where the user has internet access; system fonts are used when unavailable.

### Feedback transparency

**GitHub Pages / offline mode:** The program deterministically checks the chosen operator and predicted numeric result, then uses a lightweight keyword-based practice heuristic to evaluate the written explanation. It supplies curated educational explanations on correct answers and hints on mistakes. **This is not real AI grading**; the offline reasoning checker may accept weak explanations or reject valid paraphrases. It is labeled as a practice checker in the interface.

**Optional local AI mode:** A Node.js backend, `server.mjs`, can be run separately with `OPENAI_API_KEY` in its server-side environment. The backend grades explanations through an AI service after the browser has confirmed the operator and numeric result. For an optional local demonstration, run `node server.mjs` with Node.js 18+ and open `http://127.0.0.1:3000`. Never put an API key in a static webpage or commit secrets. The live AI integration has **not** been validated using a real API key and is not active in the GitHub Pages gallery; a publicly deployed AI integration would require a separately hosted backend with appropriate protections.

This tradeoff keeps the required browser game fully playable and educational even when no server, network, or API credentials are available.

## Test evidence

- Automated Chromium run: all 5 levels, 15 operator challenges, item pickups, and all exit transitions completed without page JavaScript errors.
- Wrong numeric result case tested: item remains locked and a corrective explanation appears.
- 390 px wide mobile screen rendered and controls were present.
- All 15 expected C outputs independently compiled and ran with GCC in **C11** mode with `-Wall -Wextra -Werror`.

These tests were performed on the packaged code before submission. Human usability testing in additional browsers is still recommended.

## Deployment and course submission

Copy this whole directory to the course repository as:

`games/chuck-and-the-robot-factory/`

Ensure it includes `index.html`, `README.md`, `thumbnail.png`, source files, and assets. Add **one separate entry** to the course repo's `_data/games.yml` with the exact format used by existing entries. The game path should match this directory. The assignment requires a **pull request** to:

https://github.com/riseatlsu/CSC-3501-Fall-2026

Deadline listed in the assignment: **November 30, 2026**. Complete project folder stays under **35 MB**; the thumbnail must be **800 x 450 PNG under 500 KB**.

## Development note

The game was prepared with assistance from generative AI tools for coding and documentation. The assignment permits that assistance, but the submitting students are responsible for understanding the logic, verifying technical content, reviewing the implementation, and accurately representing their own contributions. The team should not claim that the static version uses live AI grading.
