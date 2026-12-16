# Skills Spotlight System

The public Skills section uses the existing editorial skill catalog and project evidence. Canonical technology names deduplicate configured records. Hidden owner-managed entries stay hidden. The catalog keeps its existing logos, descriptions, and project relationships.

## Grouping and evidence

The section displays Languages, Frontend, Backend & data, Design & motion, Development & quality, and other verified skills when present. Explicit mappings place a small number of known technologies in a clearer group. Unmapped items keep their configured category. Search matches the technology name and the localized group name. Empty groups disappear during filtering, and deep links clear a filter that would hide their target.

A positive project count links to evidence in the existing skill dialog. Skills without linked evidence retain their details and show a plain-language explanation inside the dialog.

## Interaction

- Each card inherits its brand accent through `--skill-brand` from the existing catalog. The CSS uses a dark translucent base and a separate radial reflection.
- The active card increases reflection opacity and border contrast. Neighbors retain text contrast and dimensions. Their logo and reflection opacity decrease.
- Fine-pointer hover adds a 2px lift. Keyboard focus uses a visible orange outline and the same brand tint. Touch opens the skill dialog directly. Pointer hover rules are gated by input capability.
- Reduced motion keeps state changes immediate. The effect uses CSS and the existing accessible native-dialog helper. There are no mousemove listeners, card timers, canvas rendering, or per-frame React state updates.

Primary sources in the repository are `src/data/editorial-skills.ts`, `src/components/sections/EditorialSkills.tsx`, and `src/components/sections/proof-archive.css`.
