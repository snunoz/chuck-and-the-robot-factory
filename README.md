# Chuck and the Robot Factory — Final Test Plan & Release Checklist

**Course:** CSC 3501 · Fall 2026  
**Submission target:** November 30, 2026  
**Game location:** `games/chuck-and-the-robot-factory/`  
**Release scope:** Five sectors, **30 C-operator challenges** (5 / 6 / 7 / 6 / 6)

## 1. Release overview

Chuck and the Robot Factory is a self-contained HTML5 educational game. Players move Chuck with **WASD or arrow keys**, navigate procedurally generated factory mazes, solve C-operator questions, predict integer results, explain their reasoning, collect parts, and reach each sector's exit. The released game runs **offline without an API key**. Explanations are checked using predefined rules, keyword matching, length checks, and limited spelling tolerance—not generative AI.

Implemented features include:

- Five sectors covering arithmetic, assignment, increment/decrement (including prefix/postfix), comparison, and logical operators.
- Thirty data-driven challenges, with randomized numerical examples and synchronized expected results and explanations.
- Procedurally generated mazes and randomized, reachable, non-overlapping collectible positions.
- Saved progress, completed-sector history, partial item recovery, and saved maze layouts using browser `localStorage`.
- Replayable completed levels with new mazes and item placements; progress reset with confirmation.
- Responsive desktop-oriented interface and smooth keyboard movement.
- A **heuristic explanation checker**: rule- and keyword-based feedback with limited spelling tolerance, **not AI**. C-operator choices and predicted integer results are checked deterministically.

**No separate infinite mode is included:** replay and reset already provide repeatable practice.

## 2. Checks confirmed during team playtesting

These reflect the team's reported hands-on testing of the current game, rather than a claim that every possible browser, question variation, or deployment environment was tested.

- [x] Game opens in Chrome and renders the lesson, factory map, HUD, and navigation.
- [x] Chuck moves with WASD / arrow keys; movement was reported as smooth after the refactor.
- [x] Wall collisions work, and collectibles initiate operator challenges.
- [x] Existing challenge flow accepts correctly completed questions and awards parts.
- [x] Levels unlock, completed sectors can be replayed, and the game remains playable.
- [x] Restarting a completed sector changes the maze and collectible locations.
- [x] Generated layouts are stored; inspecting the browser console confirmed that an active maze differs from the original static map and has a saved layout.
- [x] The persistent-progress feature was tested after its implementation.
- [x] The final modular JavaScript version was launched and reported to work as expected.

**Notes:** The released game uses the **PRACTICE CHECKER**. On a static local server, an unused legacy `/api/status` request may return `404`; that does not affect offline gameplay. An AI service or API key is not required and is not part of the intended release.

## 3. Final acceptance checklist (run before submission)

### Gameplay and education

- [ ] Start a fresh session: Sector 1 opens with its arithmetic mini-lesson and appropriate C examples.
- [ ] Confirm each sector covers its stated operator family and the challenge counts are **5, 6, 7, 6, 6** (30 total).
- [ ] For representative challenges in **each** sector, test a wrong operator and an incorrect predicted result; neither should award an item.
- [ ] Test empty, insufficient, and clearly irrelevant explanations; verify useful corrective feedback.
- [ ] Test valid explanations, including a minor spelling mistake; verify that the heuristic accepts appropriately worded responses and permits collection.
- [ ] Specifically compare prefix and postfix increment/decrement: the expression result must reflect the correct C semantics.
- [ ] Complete all five sectors end-to-end; confirm the final completion screen.

### Randomization and saves

- [ ] Confirm question numbers and corresponding expected results change on refresh or retry for an **unanswered** challenge, while the required operator/concept remains correct.
- [ ] Confirm a previously collected challenge retains its solved values and progress across refreshes.
- [ ] Confirm a refresh preserves the current maze and positions of uncollected items.
- [ ] Confirm every generated item and the exit are reachable, with no items on walls, on Chuck's starting tile, at the exit, or on top of another item.
- [ ] Replay a completed sector: confirm it gets a new layout and item positions, but its completion history remains recorded.
- [ ] Reset progress, confirm the reset prompt, then verify saved completion, items, and layouts are cleared as intended.

### Controls, compatibility, and presentation

- [ ] Try quick taps, held movement keys, direction changes, and walking into walls; confirm Chuck neither sticks nor passes through walls.
- [ ] Verify keyboard movement is suppressed while typing into answer inputs.
- [ ] Verify the interface on a narrow viewport; note that the game is **keyboard-controlled** and does not offer on-screen directional buttons.
- [ ] Run a smoke test in one **additional desktop browser** besides Chrome.
- [ ] Check browser DevTools Console for new runtime errors (an unused legacy `/api/status` 404 is not a game failure).
- [ ] Confirm `thumbnail.png` is **800 × 450**, under **500 KB**, and says **5 LEVELS / 30 CHALLENGES**.

### Repository and course submission

- [ ] Confirm `index.html` loads `levels.js`, `questions.js`, `maze.js`, `controls.js`, `renderer.js`, `ui.js`, and `game.js` in the correct `defer` order.
- [ ] Confirm `README.md` inside the game directory matches the **current 30-challenge version**.
- [ ] Confirm game assets and scripts use relative paths and run under the course repository's `/games/chuck-and-the-robot-factory/` folder.
- [ ] Confirm the self-contained game folder is within the professor's size limit (**35 MB**).
- [ ] Add the gallery entry to the professor's `_data/games.yml` in the repository's existing format.
- [ ] Open the final pull request **against `riseatlsu/CSC-3501-Fall-2026`**, not merely the team's development repository.
- [ ] Verify contributor names, description, lesson objective, game URL, and thumbnail URL in the course submission.

## 4. Quick local validation

Run from the **team repository root**:

```bash
python3 -m http.server 8000
```

Open:

`http://localhost:8000/games/chuck-and-the-robot-factory/`

In a separate terminal, check JavaScript syntax:

```bash
for file in games/chuck-and-the-robot-factory/*.js; do
  node --check "$file" || exit 1
done
git diff --check
```

The optional legacy `server.mjs` and `challenges.json` files are **not used by the released static game**. Do not start a Node backend or configure an API key for the course demo. This plan does not claim live AI grading.

## 5. Work performed and contribution evidence

The project was substantially implemented and integrated during a concentrated development session near the submission deadline. GitHub pull requests, commits, reviews, and testing notes are the authoritative records of who contributed specific work.

To compile a contribution record, use:

```bash
git log --all --date=short --pretty=format:'%ad | %an | %s' -- games/chuck-and-the-robot-factory/
```

Record verified contributions rather than automatically assigning a completed role to every team member:

| Contributor | Verified changes / PRs | Tests or review completed |
| --- | --- | --- |
| _Fill in from Git history_ | _PR links or commit IDs_ | _Observed activities_ |
| _Fill in from Git history_ | _PR links or commit IDs_ | _Observed activities_ |

If individual participation affects grading, communicate any discrepancy **privately and factually to the instructor**, with links to PRs, commits, and shared work—not unverified accusations in the public project documentation.

## 6. Release decision and known limitations

**Release criterion:** all course-submission checks are complete, and any remaining unverified testing is accurately disclosed.

- Core educational gameplay runs locally in a modern browser without installation or paid services.
- The offline feedback system uses heuristics; it may accept an inadequate paraphrase or reject a technically correct answer.
- The released game deliberately uses a heuristic explanation checker, not an AI model. Legacy optional backend files, if retained in the repository, are not part of the tested release.
- This is a keyboard-oriented desktop game; a narrow layout does not imply touch movement support.

**Final milestone:** Submit the game-folder contents and gallery metadata in the professor's course-repository pull request by **November 30, 2026**.
