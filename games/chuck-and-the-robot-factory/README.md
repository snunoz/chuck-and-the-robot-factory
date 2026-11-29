# Chuck and the Robot Factory

**CSC 3501 · Computer Organization and Design · Fall 2026**

An interactive HTML5 educational game that teaches **C programming operators** by controlling a robot in a factory. The five-level topic was selected in the team's approved proposal. The game makes the connection between code and computer systems explicit: integer arithmetic, updates to stored variables, counters, comparison results, and digital logic.

## Learning objective

By the end of the game, a learner should be able to **select an appropriate basic C operator, predict the integer result of a short C expression, and explain how that result controls a simulated factory mechanism**. The five sectors contain 30 challenges covering arithmetic, assignment, increment/decrement, comparison, and logical operators.

## How to play

1. Open `index.html` in a modern browser. No installation or account is needed for offline play.
2. Read Chuck's new skill tutorial and the hardware/factory explanation at the beginning of each sector.
3. Move with **WASD** or the **arrow keys**. Walls block movement.
4. Walk onto each glowing factory part (battery, gear, key). Choose the missing C operator, predict the numeric output, and explain why it works.
5. Correct reasoning enables part recovery, updates the simulated factory state panel, and marks the relevant machine tile as activated.
6. Collect all required parts in the current sector. The required count varies by level. Enter the glowing exit gate to advance.
7. Finish all five sectors to complete the training program.

A question can be retried. The reset button clears the locally saved level unlocks. Level unlock progress uses browser `localStorage`.

## Level design / learning integration

| Sector | Operators | Factory application and observable result | Challenges |
|---|---|---|---:|
| 1 - The Assembly Line | `+`, `-`, `*`, `/`, `%` | Calculate parts, energy and supply quantities; ALU connection | 5 |
| 2 - Power Management | `=`, `+=`, `-=`, `*=`, `/=`, `%=` | Update stored energy and inventory variables; show updated machine values | 6 |
| 3 - The Counter Room | `++`, `--`, prefix vs postfix | Advance and reduce counters; distinguish expression results from final stored values | 7 |
| 4 - Quality Control | `==`, `!=`, `>`, `<`, `>=`, `<=` | Evaluate readiness and quality checks; conditions produce integer `1` or `0` | 6 |
| 5 - The Final Gate | `&&`, `\|\|`, `!` | Combine and negate conditions; model logic-gate behavior | 6 |
| **Total** | | | **30** |

Each sector presents a lesson, unlockable puzzles, immediate formative feedback, a simulated machine-state update and a recap. Required collectible counts are derived from the level data. The result of a C challenge is represented on the factory dashboard and the solved mechanism on the map; it is not only an unrelated quiz gate.

### Key concepts

- Integer division truncates toward zero; `15 / 4` produces `3`, while `17 % 5` produces `2`.
- Direct assignment replaces a stored value; compound assignment performs an operation and stores its result. `=` assigns, whereas `==` compares.
- Prefix increment/decrement yields the updated value; postfix yields the original value while still changing the variable. Starting independently with `x = 5`, `++x` yields 6, `x++` yields 5, `--x` yields 4, and `x--` yields 5. Avoid unsequenced modifications such as `x++ + ++x` in C.
- Strict comparisons exclude equality; inclusive comparisons include it. C comparison results are `1` or `0`.
- Logical AND requires both conditions to be true, OR requires at least one, and NOT reverses truth. Zero is false and nonzero is true in C.

## Technical architecture

- `index.html` — semantic screen layout, directions, dashboard and dialogs.
- `styles.css` — responsive industrial-themed interface.
- `levels.js` — level maps, lessons, challenge prompts, operator choices, expected results and offline feedback keywords.
- `game.js` — rendering, collision, tutorial logic, challenge validation, state changes, feedback and progression.
- `thumbnail.png` — course gallery thumbnail (required: 800 x 450 PNG under 500 KB).
- `challenges.json`, `server.mjs` — **optional** local AI-feedback backend and server-side challenge answer key. They are not required to play on GitHub Pages.

The frontend uses vanilla JavaScript and Canvas (no npm packages or build step). Gameplay resources are local. Google Fonts may be requested where the user has internet access; system fonts are used when unavailable.

### Feedback transparency

**GitHub Pages / offline mode:** The program deterministically checks the chosen operator and predicted numeric result, then uses a lightweight keyword-based practice heuristic to evaluate the written explanation. The spelling-tolerance improvement is intended to recognize minor typos in relevant keywords. The checker supplies curated explanations and hints. **This is not real AI grading**; it may accept weak explanations or reject valid paraphrases. It is labeled as a practice checker in the interface.

Prediction and explanation validation are intended to reject malformed integer input and insufficient reasoning before grading. The regression checklist below should be used to confirm the final integrated behavior, including spelling tolerance and explanation limits.

**Optional local AI mode:** A Node.js backend, `server.mjs`, can be run separately with `OPENAI_API_KEY` in its server-side environment. The backend grades explanations through an AI service after the browser has confirmed the operator and numeric result. For an optional local demonstration, run `node server.mjs` from the game directory with Node.js 18+ and open `http://127.0.0.1:3000`. Never put an API key in a static webpage or commit secrets. Live AI grading has **not** been validated using a real API key and is not active in the GitHub Pages gallery; a publicly deployed AI integration would require a separately hosted backend with appropriate protections.

This tradeoff is designed to keep the required browser game playable and educational even when no server, network, or API credentials are available.

## Test evidence

### Original packaged version (15 challenges)

The team's original README recorded the following results for the earlier package:

- Automated Chromium run: all five levels, 15 challenges, item pickups and exit transitions completed without page JavaScript errors.
- Wrong numeric result case: item remained locked and corrective feedback appeared.
- A 390 px wide mobile screen rendered with the then-existing controls.
- All 15 expected C outputs compiled and ran with GCC in C11 mode using `-Wall -Wextra -Werror`.

These historical results do not establish that the expanded version passes the same browser tests.

### Expanded version (30 challenges)

On November 29, 2026, the supplied `levels.js` was checked independently:

- JavaScript level data parsed successfully using Node.js.
- All 30 completed C snippets compiled together with GCC using `-std=c11 -Wall -Wextra -Werror` and passed assertions for their expected integer results.
- All challenge IDs were unique and each correct operator was included in its answer choices.
- All collectible locations were distinct within their respective levels and did not occupy walls, the starting tile or the exit tile.
- A flood-fill traversal from the starting tile confirmed that all collectibles and all five exit tiles were reachable on the supplied maps.

These are data and C-expression checks, not an end-to-end browser test. The latest `game.js`, backend answer key and live AI service were not independently verified as part of this documentation update.

### Final regression checklist (pending verification)

Run the following checks on the integrated `develop` version before submission. Record actual outcomes rather than treating expected outcomes as passing results.

| Test | Expected behavior | Status |
|---|---|---|
| Keyboard movement and collisions | WASD and arrows move Chuck; walls block movement | Pending |
| Prediction validation | Reject non-integers, incorrect results and over-limit input; scrolling does not change the answer | Pending |
| Explanation validation | Reject blank, whitespace-only and out-of-limit explanations; show clear feedback | Pending |
| Offline spelling tolerance | Accept a meaningful correct explanation with a minor typo; reject clearly unrelated reasoning | Pending |
| Prefix/postfix questions | Distinguish snapshot values from updated counters | Pending |
| Comparison and logical questions | Correctly distinguish strict/inclusive comparisons and true/false cases | Pending |
| Collectible progression | Require 5, 6, 7, 6 and 6 items respectively; exit remains locked until all required parts are collected | Pending |
| Complete browser playthrough | Complete all 30 challenges and five sectors without JavaScript errors | Pending |
| Saved progress and reset | Level unlocks persist on reload; reset clears unlock progress | Pending |
| Responsive layout | Verify readability and keyboard usability at desktop and narrow viewport sizes | Pending |
| Backend synchronization | All challenge IDs, prompts, code, correct operators and outcomes agree with `levels.js` | Pending |
| Optional live AI / fallback | AI feedback works when configured; offline checker remains available if service fails | Pending |

## Deployment and course submission

Copy this whole directory to the course repository as:

`games/chuck-and-the-robot-factory/`

Ensure it includes `index.html`, `README.md`, `thumbnail.png`, source files, and assets. Add **one separate entry** to the course repo's `_data/games.yml` with the exact format used by existing entries. The game path should match this directory. The assignment requires a **pull request** to:

https://github.com/riseatlsu/CSC-3501-Fall-2026

Deadline listed in the assignment: **November 30, 2026**. Complete project folder stays under **35 MB**; the thumbnail must be **800 x 450 PNG under 500 KB**.

## Development note

The game was prepared with assistance from generative AI tools for coding and documentation. The assignment permits that assistance, but the submitting students are responsible for understanding the logic, verifying technical content, reviewing the implementation, and accurately representing their own contributions. The team should not claim that the static version uses live AI grading.
