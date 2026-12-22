# MINDCRAFT content audit

Audit of the app at commit `d7b0963`, before any content enrichment. No content has been changed.

## Summary

- MINDCRAFT has **one kind of content: practice exercises.** There are 88 of them, about 26,000 words in total. There are no lessons, courses, learning paths, concept explanations, glossary, question banks or AI templates.
- **There is too little content for daily use.** With 4 exercises per type per level, a learner runs out of new exercises at their level after about 4 sessions. After that the app borrows from other levels. The whole bank lasts about 16 sessions before exercises repeat.
- **Concepts are mentioned but never taught.** Biases, logical tools and thinkers appear in passing inside an exercise's analysis. There is no explanation of what a concept is, how it works, when it fails, or how to spot it.
- **Large areas of the requested curriculum are missing entirely:**
  - formal logic
  - most named cognitive biases
  - advanced thinking tools (first principles, second-order thinking, Bayesian reasoning and others)
  - seven of the ten Indian philosophical traditions
  - Sun Tzu and *The 48 Laws of Power*
  - emotional intelligence as its own domain
  - general knowledge
  - English fluency
- **What exists is sound and worth keeping.** The scenarios are realistic, key points and follow-ups match the scenarios, and the analyses separate research from opinion. The enrichment should add to this content, not replace it.

## 1. App structure

| What the brief asks about | What exists |
|---|---|
| Learning domains | Six exercise types: A Critical reasoning, B Human nature, C Philosophy, D Speaking, E Strategy, F Reflection (`src/lib/content.ts`, `TYPES`) |
| Courses and learning paths | **None.** Difficulty is the only progression: levels 1–4 |
| Lessons and topics | **None.** Each exercise's `focus` field is a short topic tag |
| Daily practice | One session a day: one exercise of each type A–F (`buildSession` in `src/lib/engine.ts`) |
| Question banks | **None** (no multiple choice, quick drills or recall items) |
| AI content templates | **None.** The app is static by design; all content is JSON in `src/content/` |
| Assessment | Self-scoring. The learner ticks the key points they covered (60%) and rates themselves 1–10 on each rubric dimension (40%). Each type has 4–7 fixed rubric dimensions |
| Progress tracking | One state object stored on the device (`AsyncStorage`, key `mindcraft.v1`). It records attempts and the review queue per exercise ID, the exercise IDs in each session, the level, the streak and drafts |
| Content data structure | `Exercise { id, type, level, title, focus, scenario, tasks[], keyPoints[], followups[], analysis }` |

### Compatibility rules for any enrichment

Saved progress refers to exercises by `id`, so:

1. **Never rename or delete an existing `id`.** Doing so would orphan attempts, review entries and past sessions. To retire an exercise, add a flag such as `"retired": true` and filter it out when building sessions.
2. **New fields must be optional.** Older saved state and older content must still load.
3. **New exercises can be added freely** with new unique IDs. Sessions pick them up automatically.
4. **A new exercise type such as G needs code changes.** These include `TYPES`, the rubric dimensions, session building (which assumes exactly six slots) and the Today screen's six-step track. This is the one place the "content only" goal touches code.
5. **Existing content can be deepened in place,** for example a longer analysis, an extra key point or linked concepts, as long as the IDs stay the same. One caution: adding a key point changes the denominator of the coverage score, which makes old and new scores slightly less comparable.

## 2. Content inventory

| Type | Count | Level 1 | Level 2 | Level 3 | Level 4 |
|---|---|---|---|---|---|
| A Critical reasoning | 16 | causal inference; survivorship; post hoc and seasonality; sample size | Simpson's paradox; confounding; conflicting experts; A/B stopping rules | observational vs. experimental; base rates; policy evaluation; steelmanning | deep uncertainty; interdisciplinary policy; trusting experts; option value |
| B Human nature | 16 | reciprocity; defensiveness; audience effects; favouritism | credit vs. coordination; psychological safety; new leader; constant critic | mixed motives; charisma; rapport tactics; competing narratives | strong cultures; subtle manipulation; group polarisation; self-deception |
| C Philosophy | 16 | loyalty vs. justice; truth vs. happiness; moral luck; egoism | freedom; relativism; power and character; conflicting duties | utilitarianism vs. rights; noble lie; free will; future generations | ethics of belief; meaning; personal identity; inheritance and justice |
| D Speaking | 16 | pay for results; social media; trades; leadership | meritocracy; AI and jobs; history's victors; privacy | democracy and the long term; moral progress; stakeholders; free speech | epistocracy; growth; the self; looking busy |
| E Strategy | 16 | credit-taking manager; weekend demands; disagreeing upward; fixed salary budget | reorg secret; conflicting bosses; reputation rumour; change resistance | supplier leverage; coalitions; adjusted numbers; poaching | restructuring; price war; product recall; career bet |
| F Reflection | 8 | 8 generic prompts used at every level, not tied to the day's exercises |

Average word counts per exercise: scenario 61, tasks 39, key points 64, follow-ups 38, analysis 97.

## 3. Coverage of the requested curriculum

The table counts how many of the 88 exercises mention each topic anywhere in their text. A mention is not the same as being taught: even topics with hits are mostly named once in an analysis and never explained. Very broad keywords such as "change", "manager" and "confidence" are left out because they overcount.

### A. Critical thinking and reasoning

| Area | Covered | Missing or superficial |
|---|---|---|
| Logic | Validity (2 mentions), paradox (Simpson's, 1) | **Deduction, induction, abduction, propositional and predicate logic, syllogisms, necessary vs. sufficient conditions, soundness and contradiction: 0.** This is the biggest gap in the curriculum |
| Argumentation | Evidence evaluation (37), counterarguments (16), steelmanning (7), falsifiability (4), reconstruction (2) | Rebuttals and burden of proof: 0. Reconstruction is asked for but its method is never taught (premise → conclusion, hidden premises) |
| Cognitive biases | Survivorship (2), self-serving (3), groupthink (3), hindsight (2), plus 1 each for confirmation, anchoring, attribution error, sunk cost and halo | **Availability, Dunning–Kruger, framing and authority bias: 0.** Every bias that is present appears only incidentally |
| Advanced thinking | Causal inference (6), uncertainty (12), scenarios (4), probability (4) | **First principles, second-order thinking, systems thinking, inversion, Bayesian reasoning and decision theory: 0.** No exercise involves numbers to work out, such as a Bayesian update or an expected-value calculation |

### B. Philosophy

| Area | Covered | Missing or superficial |
|---|---|---|
| Ethics | Strong: utilitarianism, Kant, virtue ethics, moral luck, Ross, Rawls and Nozick, Parfit | Good depth; could add the trolley problem family and moral particularism |
| Other Western topics | Epistemology (Clifford and James), personal identity (Locke, Parfit), free will (Frankfurt, Strawson), Mill on speech, Berlin and Pettit on liberty | **Stoicism (1 passing mention), Epicureanism (0), rationalism vs. empiricism as a debate (0), philosophy of mind (1), philosophy of science (Popper named once; Kuhn 0).** Socrates, Epictetus, Marcus Aurelius and Russell are never named, although the original master prompt lists them |
| Indian traditions | Bhagavad Gita (1), Buddhism (2), Vedanta (1), all as side notes | **Nyaya, Vaisheshika, Samkhya, Yoga, Jain philosophy, Charvaka and the Arthashastra: 0** |

### C. Human nature and psychology

Covered incidentally: motivation (10), trust (13), reciprocity (4), social influence and Cialdini (8), group dynamics (4), attribution (1). **Missing:** cognitive dissonance (0), envy as a topic (1), conformity research such as Asch (1 indirect), impression management (1), personality science such as the Big Five (0), behavioural economics, including loss aversion, nudges and prospect theory (1), and Haidt's moral foundations (0). B exercises already teach the difference between observation and interpretation well. That habit should carry into every new item.

### D. Power, influence and strategy

Negotiation (6), incentives (14) and reputation (7) are reasonably present. **Missing:** Sun Tzu (0), *The 48 Laws of Power* (0), *The Prince* (1 mention), game theory beyond a single price-war case (1), information asymmetry (1). No principle follows the 8-part treatment the brief asks for (principle, mechanism, why it works, where it fails, historical and modern examples, how to recognise it, ethical response).

### E. Office politics and organisational intelligence

This is the strongest area: the 16 E exercises plus several B exercises cover credit, blame, difficult managers, stakeholders, reorganisations, change and reputation. **Thin:** managing upward (1), formal vs. informal power (2), boundary setting (3), professional documentation as a skill (mentioned in key points, never taught), career positioning (a few). There are no multi-step simulations, where a choice leads to consequences and then another choice.

### F. Emotional intelligence and self-mastery

**There is no domain for this.** F (Reflection) only covers metacognition. Impulse control and delayed gratification have 0 mentions; resilience, self-awareness and cognitive flexibility have 1 each. Stoic practices such as the dichotomy of control and negative visualisation are never taught.

### G. General knowledge, and English fluency

**Neither exists.** (The brief's section G and the English-fluency section were cut off, so they are audited only as absent.)

## 4. Repetition and quality

- **Templates are identical within a type.** All 16 philosophy exercises use the same five tasks (state your position → reasoning → assumptions → strongest objection → refine). All 16 speaking topics use the same four-step structure. The structure is sound teaching, but after a week every C and D exercise feels the same. The fix is varied formats, not new wording. Examples:
  - reconstruct an argument as numbered premises
  - spot the fallacy
  - rank the explanations
  - rewrite a weak paragraph
  - a timed rebuttal
  - a numeric Bayesian update
  - a branching workplace simulation
- **Every exercise has exactly 3 follow-ups.** That's fine, but they are always open-ended. There are no quick recall or check questions.
- **Reflection (F) is detached from the day.** Its 8 prompts are generic and repeat about every 8 sessions.
- **The shortest analyses are in D** (76–85 words: D-3-1, D-4-4, D-2-4, D-4-1, D-4-2) and C-4-3 (82 words). These need the most deepening.
- **Exercises have no links between them.** Nothing connects an exercise to the concepts it practises, so the app can't say "you missed confounding again; read the concept card".
- **Accuracy:** claims are generally hedged appropriately (Hawthorne effect, power research, Pinker on violence). Any enrichment should get a fact-check pass with the same standard: well-established facts only, and no invented quotations or studies.

## 5. Proposed enrichment approach

The goal is a curriculum, not just more exercises, while keeping the app's architecture and saved progress intact.

1. **Add a concept library** (`src/content/concepts/*.json`): one card per concept, with an ID, domain, summary, explanation, mechanism, examples, how to recognise it, where it fails, related concepts and sources. Power and strategy principles use the brief's 8-part template. This is where lessons and learning paths come from: an ordered list of concept IDs per domain.
2. **Link exercises to concepts:** add an optional `concepts: string[]` field to every exercise, old and new. The result screen can then show "concepts practised" and the progress tab can show which concepts are weak. Old progress is unaffected.
3. **Deepen the existing 88 in place:** same IDs; expand the analyses (especially D and the shortest C), add concept links, and tie F reflections to the day's concepts.
4. **Add new exercises with varied formats.** Target about 12 per type per level (about 300 exercises, roughly 2 months of new daily content per level), weighted towards the gaps above: logic, biases, advanced thinking tools, Indian philosophy, power principles and emotional intelligence.
5. **New domains** (emotional intelligence, general knowledge, English fluency) need a decision on how they fit the 30–40 minute daily session (see below).
6. **Work in phases,** each one reviewed, type-checked and fact-checked before the next:
   - Phase 1: concept library and exercises for logic, argumentation and biases
   - Phase 2: philosophy, including the Indian traditions
   - Phase 3: psychology, power and office politics
   - Phase 4: emotional intelligence
   - Phase 5: English fluency and general knowledge

## 6. Decisions needed before enrichment starts

1. **The rest of the brief.** Section G (general knowledge) and the English-fluency curriculum were cut off.
2. **How new domains fit the daily session.** Options:
   - (a) add a seventh slot, which makes sessions about 45 minutes
   - (b) rotate emotional intelligence and English through existing slots, for example F alternates between reflection and emotional intelligence
   - (c) make them optional extra tracks outside the daily session
3. **Volume per phase.** About 12 exercises per type per level is proposed. More is possible, but each item needs careful writing and fact-checking.

## 7. Progress

**Decision:** new domains rotate into the existing six slots. Each slot has one or more *tracks*, and the preferred track moves on by one each session. Due reviews still come first, and sessions stay at six exercises.

**Phase 1 (done): logic, argumentation, biases**

- Engine:
  - optional `track` and `concepts` fields on exercises
  - `tracks` per type in `TYPES`
  - track rotation in `pickFor`
  - `conceptStats`
- Content:
  - `src/content/concepts/reasoning.json`: 18 concept cards (logic and argumentation)
  - `src/content/concepts/biases.json`: 13 bias cards, each stating how well established the research is
  - `src/content/tracks/logic.json`: 16 exercises, slot A, track *Logic & argument*, IDs `AL-<level>-<n>`
  - `src/content/tracks/biases.json`: 16 exercises, slot A, track *Bias spotting*, IDs `AB-<level>-<n>`
  - 26 existing A and B exercises are linked to concepts; their IDs and other fields are unchanged
- Screens:
  - a concept card screen
  - a Concepts view in the Library
  - "Concepts practised" on the result screen, shown only after an attempt
  - "Concepts to revisit" on the Progress tab
- Slot A now has 48 exercises (12 per level), up from 16. The bank has 120 exercises and 31 concepts.
- Planned concept IDs (`think.base-rates`, `think.bayes`, `think.causal`) are already referenced as related concepts. The app hides them until Phase 1b adds the advanced-thinking cards.

**Phase 1b (done): advanced thinking tools**

- `src/content/concepts/thinking.json`: 11 cards:
  - first principles
  - second-order thinking
  - systems thinking
  - inversion and the pre-mortem
  - base rates and the outside view
  - Bayesian updating
  - probabilistic thinking and calibration
  - causal inference
  - expected value and decision theory
  - scenario analysis
  - risk vs. uncertainty
- `src/content/tracks/thinking.json`: 16 exercises, slot A, track *Thinking tools*, IDs `AT-<level>-<n>`. Five involve calculations (Bayes with natural frequencies, odds updating, expected value, Brier scores), and every worked number was checked by computation.
- 13 more existing A and E exercises are linked to these concepts. Every related-concept link now resolves.
- Slot A rotates through four tracks and has 64 exercises (16 per level). The bank has 136 exercises and 42 concepts.

**Phase 2 (done): philosophy**

- `src/content/concepts/indian.json`: 10 cards: Nyaya, Vaisheshika, Samkhya, Yoga, Vedanta (Advaita, Vishishtadvaita, Dvaita), Buddhist philosophy, Jain many-sidedness, Charvaka, the Arthashastra and the Bhagavad Gita.
- `src/content/concepts/western.json`: 13 cards: the Socratic method, Stoicism, Epicureanism, utilitarianism, Kant, virtue ethics, existentialism, rationalism and empiricism, social contract, philosophy of mind, philosophy of science, pragmatism and the experience machine.
- Philosophy cards add *Key ideas* and *Main objections*. Every card presents opposing views and notes uncertain dates and authorship (for example, the Arthashastra's compilation, and Charvaka being known mainly through its opponents).
- `src/content/tracks/indian.json` (track *Indian philosophy*, IDs `CI-<level>-<n>`) and `src/content/tracks/western.json` (track *Schools of thought*, IDs `CS-<level>-<n>`): 16 exercises each, slot C.
- All 16 existing C exercises and 6 D exercises are linked to the philosophy cards.
- Slot C rotates through three tracks. The bank has 168 exercises and 65 concepts.

**English structure and fluency (done):** see `docs/english-plan.md`. Slot D rotates through four tracks, so English appears in 3 of every 4 sessions. The bank has 216 exercises and 96 concepts.

**Phase 3 (done): office dynamics, projects and strategy, explaining and influencing, habits**

The ideas come from a separate set of study notes on workplace cases, project case studies and book summaries. Its vocabulary and phrasal-verb material was left out. Only the mechanisms and published theories were used: the workplace scenarios are new, fictional and set in other fields.

- Concept cards (46):
  - `src/content/concepts/office.json`: 17 cards, group *Office dynamics*, IDs `off.*`
  - `src/content/concepts/projects.json`: 15 cards, group *Projects & strategy*, IDs `proj.*`
  - `src/content/concepts/influence.json`: 8 cards, group *Explain & influence*, IDs `com.*`
  - `src/content/concepts/habits.json`: 6 cards, group *Learning & habits*, IDs `hab.*`
- Exercises (56):
  - `src/content/tracks/office.json`: 16, slot B, IDs `BO-<level>-<n>`
  - `src/content/tracks/projects.json`: 16, slot E, IDs `EP-<level>-<n>`. Five are real cases: Denver airport, Sydney Opera House, Airbus A380, Heathrow Terminal 5 and the Big Dig
  - `src/content/tracks/clarity.json`: 16 written drills with model answers, slot D, IDs `DC-<level>-<n>`
  - `src/content/tracks/habits.json`: 8 reflections, slot F, IDs `FH-<n>`
- Cards say how well established an idea is where that matters. Labels such as “decision laundering” and “elsewhere effect” are marked as practical terms, not research terms.
- 29 existing B, D and E exercises are linked to the new cards.
- Engine:
  - a slot can set a `rotation`. Slot D uses it so that English keeps 6 of every 8 turns
  - reflections now show the one seen longest ago. The old rule would have reached only 9 of the 16
- The bank has 272 exercises and 142 concepts.

**Next:**

- More psychology and power theory: conformity, cognitive dissonance, personality, prospect theory, Sun Tzu, *The 48 Laws of Power*
- Phase 4: emotional intelligence
- General knowledge, once section G of the brief is supplied
