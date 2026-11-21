# Acceptance tests & 20-day delivery plan

## Demo checklist (test in Chrome and a second browser)

- [ ] Opening `index.html` shows the first arithmetic lesson.
- [ ] Lesson includes at least one valid C code example and an important caveat.
- [ ] Dismiss lesson and move with WASD, arrows, and onscreen movement buttons.
- [ ] Walls block Chuck; a locked exit does not progress.
- [ ] Moving onto each part opens its specific question.
- [ ] Wrong operator produces corrective feedback and does not grant the part.
- [ ] Correct operator but empty/irrelevant reasoning does not immediately grant the part.
- [ ] Correct operator + reasonable explanation unlocks **COLLECT**.
- [ ] Taking each of the three parts changes the HUD and makes the exit glow.
- [ ] Walking into exit completes a level and presents a recap.
- [ ] Next level introduces a new skill and new problems.
- [ ] All 5 levels / 15 parts are reachable and completable.
- [ ] Level unlocks persist after reload; locked levels can't be selected.
- [ ] Reset button wipes progress after confirmation.
- [ ] Layout remains usable on mobile-sized screens.
- [ ] With OPENAI_API_KEY configured, AI feedback responds correctly to accurate, wrong, and partially right explanations (live test still needed).

## Suggested schedule: Nov 10–Nov 30, 2026

| Date | Milestone | Definition of done |
| --- | --- | --- |
| Nov 10–12 | Agree scope, place prototype in team's GitHub | Everyone can play Level 1, one contributor per task |
| Nov 13–16 | Stabilize movement, item triggers, level progression | All 5 levels playable without showstoppers |
| Nov 17–20 | Complete teaching text and challenge QA | Every example compiles/behaves as described; test mistakes and hints |
| Nov 21–24 | Deploy and validate AI service | API key only on server; correct and incorrect student answers tested |
| Nov 25–27 | Playtest and polish | At least 3 students unfamiliar with C can finish with feedback |
| Nov 28–29 | README, presentation, video, demo rehearsal | Repository and demo are reproducible; backup offline plan ready |
| Nov 30 | Submit | Final files, GitHub link, requirements checklist |

## Ownership suggestion (5-person team)

- **Gameplay lead:** character movement, maze, collisions, exit triggers.
- **Curriculum lead:** C lessons, 15 prompts, accurate examples and explanations.
- **AI/backend lead:** grading endpoint, prompt, hosting, API security, fallback.
- **UI/art lead:** Chuck/factory visuals, overlays, responsive layout, accessibility.
- **QA/release lead:** GitHub, README, cross-browser testing, rubric, presentation.

Each role can contribute tests; make one person responsible for final integration and merges.
