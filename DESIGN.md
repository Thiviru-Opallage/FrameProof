# FrameProof design system

FrameProof is an operating tool for reviewers. Its interface borrows from an editorial proof sheet: quiet paper surfaces, precise dividers, measured labels, and a restrained green accent. The work under review carries the rich color.

## Tokens

| Role    | Value     | Use                          |
| ------- | --------- | ---------------------------- |
| Page    | `#f7f8f4` | Workbench background         |
| Surface | `#ffffff` | Evidence panels              |
| Ink     | `#20241f` | Primary text                 |
| Muted   | `#73796f` | Supporting text              |
| Line    | `#e1e4dc` | Dividers                     |
| Accent  | `#315b45` | Primary action and selection |
| Pass    | `#2f7251` | Verified behavior            |
| Fail    | `#b25545` | Reproduced defect            |

Interface type uses locally bundled DM Sans, with Manrope for headings, for stable captures across the owned Chromium runner. Labels and body copy remain sentence case. Monospace is reserved for fixture IDs, commits, coordinates, and run metadata.

## Composition

- The workbench has a 244 px navigation rail and fluid content capped near 1500 px.
- Library rows emphasize task names and keep metadata in aligned columns.
- Detail pages place the target mockup beside workflow and viewport facts.
- Review pages give screenshot comparison more width than criterion results and notes.
- At narrow widths, evidence stacks in reading order and fixture controls remain at least 44 px tall.

## Interaction

- Fixed and intermittent actions use immediate state changes; keyboard-triggered controls do not wait for motion.
- Occasional drawers and modals use short transform or opacity entrances, with reduced-motion opacity fallback.
- Buttons have subtle press feedback. Focus rings remain visible in warm amber.
- Behavioral verdicts come from interaction checks. Captures support human visual judgment.
