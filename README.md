# Chuck and the Robot Factory

An HTML5, browser-based educational game for learning C operators. Built as a playable prototype from the one-page **Chuck And The Robot Factory** project brief.

## Play now (no setup)

1. Download/extract the project ZIP.
2. Open `index.html` in Chrome, Firefox, Safari, or Edge.
3. Read the mini-lesson, click **LET'S EXPLORE**, and move Chuck with **WASD**, **arrow keys**, or the onscreen buttons.
4. Move onto each glowing factory part, select the missing C operator, and write an explanation in your own words.
5. Collect the battery, gear, and key. Step on the orange exit gate to unlock the next sector.

All five levels and their 15 challenges work offline. Offline **practice feedback is a lightweight keyword-and-length heuristic, NOT an AI**: it can accept a weak answer or reject a good paraphrase. A real AI evaluator is supported through the optional backend below.

## Enable real AI explanation feedback (optional)

Requires Node.js 18+ and an OpenAI API key (usage may incur API charges):

```bash
cd chuck_robot_factory
export OPENAI_API_KEY="your_api_key_here"    # macOS/Linux; do NOT paste into game.js
node server.mjs
```

Visit http://127.0.0.1:3000/ in a browser. The green status label switches to **LIVE AI TUTOR**. API keys stay server-side. By default, the backend uses the `gpt-4.1-mini` model via the OpenAI Responses API; override with `OPENAI_MODEL` if needed. On a remote deployment, serve the Node app behind HTTPS and add production authentication/abuse protection.

**Without a key:** `node server.mjs` still serves the game, but uses offline practice feedback. Double-clicking `index.html` also works offline.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Semantic HTML page, controls, and pop-up containers |
| `styles.css` | Responsive factory-inspired UI |
| `game.js` | Level definitions, canvas rendering, movement, question/feedback loop, local progress |
| `challenges.json` | Server-side answer key for the 15 challenges |
| `server.mjs` | Optional local static server and private API proxy for live AI grading |
| `TEST_PLAN.md` | Manual acceptance tests and roadmap |

## Learning progression

| Level | Operator category | Three items/questions |
| --- | --- | --- |
| 1: Assembly Line | Arithmetic (`+`, `-`, `*`, `/`, `%`) | Add, multiply, divide |
| 2: Power Management | Assignment (`=`, `+=`, `-=`, `*=`, `/=`) | Add-assign, subtract-assign, multiply-assign |
| 3: Counter Room | Increment/decrement (`++`, `--`) | Postfix increment, decrement, prefix increment |
| 4: Quality Control | Comparisons (`==`, `!=`, `>`, `<`, `>=`, `<=`) | Greater/equal, equality, strict greater-than |
| 5: Final Gate | Logical (`&&`, `||`, `!`) | AND, OR, NOT |

## GitHub deployment

The frontend is static and can be placed on GitHub Pages. However, **GitHub Pages cannot host `server.mjs`**; the live AI grading endpoint must be deployed independently to a server or serverless function with its own secret. This prototype assumes the API endpoint shares the same origin. Without that server, GitHub Pages uses the offline practice checker.

## Technical details and design decisions

- Uses HTML, CSS, and vanilla JavaScript, no framework, no bundler, no paid packages.
- Canvas renderer draws Chuck, obstacles, tiles, collectibles, and the exit; no copyrighted game graphics.
- Browser localStorage remembers highest unlocked sector. In-progress item collection resets when switching or reloading levels.
- Each challenge checks operator choice deterministically. The AI evaluates the *written reasoning*, not the operator itself.
- The AI is **not** required for the core game to remain playable; its live feedback is the main feature still requiring an API key, deployment and testing.
- The source document is a conceptual plan; in this prototype, each of the five categories is represented by one level. Not every operator in the tutorial has its own challenge yet.

### Main limitations of v0.1

AI endpoint not tested with a live key; no automated browser or accessibility regression suite in the shipped prototype; no student analytics or login; no sound effects; simple movement and obstacle layouts; offline explanation judging is approximative. Add these only after the core assignment is stable.
