# Chuck and the Robot Factory

**Chuck and the Robot Factory** is a self-contained HTML5 educational game developed for **CSC 3501 — Computer Organization and Design (Fall 2026)**. Players guide Chuck through five factory sectors, practice C operators, recover machine parts, and unlock the exit to advance.

The released game is **fully playable offline** in a modern desktop browser. Its answer checker uses **deterministic operator/result validation and rule-based heuristics for written explanations—not generative AI**. No account, API key, or paid service is required.

## Play

The playable submission is located at:

[`games/chuck-and-the-robot-factory/`](games/chuck-and-the-robot-factory/)

Open [`games/chuck-and-the-robot-factory/index.html`](games/chuck-and-the-robot-factory/index.html) in a desktop browser. For a consistent local origin, from the repository root run:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000/games/chuck-and-the-robot-factory/>.

Use **WASD** or **arrow keys** to move. Step onto glowing parts to choose the missing C operator, predict the integer result, and explain the reasoning. Collect all parts and reach the exit. Review a lesson with **?** or reset saved progress with **↻**.

## Educational content

| Sector | Subject | Challenges |
| --- | --- | ---: |
| 1 — The Assembly Line | Arithmetic: `+`, `-`, `*`, `/`, `%` | 5 |
| 2 — Power Management | Assignment: `=`, `+=`, `-=`, `*=`, `/=`, `%=` | 6 |
| 3 — The Counter Room | Increment/decrement: `++`, `--`, prefix/postfix | 7 |
| 4 — Quality Control | Comparisons: `==`, `!=`, `>`, `<`, `>=`, `<=` | 6 |
| 5 — The Final Gate | Logical: `&&`, `||`, `!` | 6 |
| **Total** | | **30** |

## Features

- **Procedurally generated mazes** with reachable exits and randomized collectible positions.
- **Randomized numeric values** for unanswered C challenges; operator concepts stay consistent.
- **Offline heuristic feedback** for written explanations, including concept matching and limited spelling tolerance. It can sometimes reject valid paraphrases or accept weak reasoning.
- **Saved progress** using browser `localStorage`: collected parts, unlocked/completed sectors, and layouts survive refreshes.
- **Sector replay** with fresh mazes and parts, plus an option to reset all progress.
- **Keyboard controls** and a modular vanilla JavaScript engine; no frontend framework or build step.

## Documentation and testing

- [Game README](games/chuck-and-the-robot-factory/README.md) — gameplay instructions, file structure, mechanics, and known limitations.
- [TEST_PLAN.md](TEST_PLAN.md) — acceptance criteria, reported playtests, final verification checklist, and release steps.

The core game uses the offline checker. Legacy optional backend files may be present in the game directory but are **not required for or part of the tested static release**.

## Course submission

The course submission consists of the self-contained `games/chuck-and-the-robot-factory/` folder and an entry in the course repository's `_data/games.yml`. The team's development repository and the course submission pull request are separate.
