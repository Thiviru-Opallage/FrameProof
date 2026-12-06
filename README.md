# FrameProof

FrameProof is a local workbench for reviewing frontend implementations against owned, versioned tasks. It includes three tasks, a correct reference for each, and a candidate with a deliberately reproducible defect. No AI API or submitted-code execution is involved.

## Reproduce the demo

From a fresh clone, run one command:

```sh
node scripts/reproduce.mjs
```

The command installs locked dependencies and Chromium, runs the checks, and writes `public/artifacts/v1/report.json` plus desktop and mobile screenshots. It should finish successfully while recording the candidate's **expected** failures. Then run `npm run dev` and open [http://localhost:3000](http://localhost:3000) to browse the task library, details and review screens.

## What is checked

| Task | Reference | Intentionally flawed candidate |
| --- | --- | --- |
| Responsive filter panel | Mobile drawer, keyboard filtering, focus returns to trigger | Focus is lost on close |
| Keyboard-accessible modal | Named dialog, Escape dismissal, focus return | Missing dialog name and Escape dismissal |
| SVG selection and move | Selection, arrow-key movement, pointer drag | Keyboard and pointer movement are ignored |

The visual criterion for each task is reviewed by a human from fixed desktop (1440 × 900) and mobile (390 × 844) captures. Behavior rules are decided by Playwright interaction checks, not pixels. The runner fixes Chromium, locale, timezone, scale factor, light theme, reduced motion, viewport and fixture data. Fixture typography uses locally bundled fonts to avoid network font changes.

Task definitions live in `fixtures/v1/tasks.json`. Fixture routes accept only the three task IDs and the `reference` or `candidate` variant. The report records each fixture ID, Git commit, criterion result and screenshot path. Human review notes are saved locally in the browser and are separate from automated evidence.

CI uploads the report, screenshots, failures and traces as a GitHub Actions artifact named `frameproof-v1-report`.
