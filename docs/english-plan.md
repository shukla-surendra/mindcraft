# English structure and fluency plan

Status: **built.** Steps E1–E5 are done.

- Concept cards: `src/content/concepts/english-phrases.json` (14), `english-structure.json` (12) and `english-fluency.json` (5), 31 cards in all, with 238 phrases in the phrase bank.
- Access: an English tab (`src/app/(tabs)/english.tsx`) with a suggested next drill, phrase search, lessons and drills by skill, plus an English card at the top of Today.
- Exercises: `src/content/tracks/english-phrases.json` (`DP-*`), `english-structure.json` (`DE-*`) and `english-fluency.json` (`DF-*`), 16 each, 48 in all. Every exercise has a model answer.

The section of the original brief on English fluency was cut off, so this curriculum is my own proposal. It uses British spelling, which matches the rest of the app's content. American forms are noted where they differ in ways that matter.

## Goals

The learner should be able to:

1. Build clear, correct sentences, especially for professional speaking and writing.
2. Use natural phrases for common situations: meetings, disagreeing, presenting, negotiating, email and small talk.
3. Speak fluently: organise thoughts quickly, keep talking without long pauses or fillers, and adapt formality to the audience.

## Where English fits in the daily session

- **English rotates into slot D (Speaking), which fits naturally.** Slot D gets four tracks: the existing *Impromptu talks* plus three English tracks.
- **That puts English in about 3 of every 4 sessions while new drills last at your level** (a fifth track, *Explain & influence*, later joined the slot), about 7 minutes each time. Sessions stay at six exercises.
- **Optional extra practice:** any English exercise can be done at any time from the Library. A new "Phrase of the day" card on the Today screen shows one phrase from the phrase bank with an example.

## Levels

Approximate mapping to the CEFR, the international scale of language levels. The app's levels describe difficulty; they are not a certification.

| App level | Approx. CEFR | Learner can… |
|---|---|---|
| 1 Foundation | B1 | handle everyday work situations in simple, mostly correct English |
| 2 Intermediate | B2 | take part in meetings and discussions with some nuance and few errors |
| 3 Advanced | C1 | present, negotiate and persuade with flexible structure and tone |
| 4 Expert | C1+ / C2 | write and speak with precision, style and diplomacy in difficult situations |

## Track 1: Sentence structure (grammar in use)

Exercise IDs: `DE-<level>-<n>`. Short drills (rewrite, correct, combine, transform), then a short piece of the learner's own writing using the structure.

| Level | Topics |
|---|---|
| 1 | Sentence basics and subject–verb agreement · present simple vs. present continuous · past simple vs. present perfect ("I finished" / "I have finished") · articles (a / an / the / no article) · forming questions correctly |
| 2 | Conditionals (zero, first, second, third) · modal verbs for politeness and possibility (could, would, might, should) · when to use the passive voice · relative clauses (who / which / that) · reported speech for summarising meetings |
| 3 | Linking ideas: subordination and connectors (although, whereas, therefore) · parallel structure · cohesion: signposting and reference · emphasis: cleft sentences ("What we need is…") · concision: cutting redundancy and heavy noun phrases |
| 4 | Hedging and precision ("this suggests" vs. "this proves") · varying sentence rhythm and length · paragraph structure (topic sentences, point → evidence → link) · editing someone else's draft · tone in difficult messages |

## Track 2: Phrases and vocabulary (functional language)

Exercise IDs: `DP-<level>-<n>`. A realistic situation; the learner writes or says what they would say, using phrases from a bank. Concept cards hold the phrase bank.

| Level | Topics |
|---|---|
| 1 | Introductions and small talk · asking for clarification and repetition · agreeing and disagreeing politely · making and responding to requests · phrases for phone and video calls |
| 2 | Running and joining meetings (opening, interrupting, keeping on track, summarising) · giving opinions with nuance · making suggestions · email openings, requests and closings · apologising and handling complaints |
| 3 | Presenting: signposting, transitions and handling questions · negotiating: proposals, conditions and concessions · giving and receiving feedback · persuading |
| 4 | Diplomatic language for conflict · business idioms and collocations, with notes on when to avoid them · leading discussions and facilitating · storytelling language · shades of meaning in precise vocabulary (claim / argue / suggest / imply) |

## Track 3: Fluency and speaking

Exercise IDs: `DF-<level>-<n>`. Timed speaking drills, using the keyboard microphone to dictate as the Speaking slot already does. The learner speaks first, then reviews against a checklist and a model answer. Optional step: record yourself on your phone and check stress, pace and fillers against a checklist.

| Level | Topics |
|---|---|
| 1 | 60-second talks on familiar topics · describing a process step by step · retelling a story or event · introducing yourself and your work |
| 2 | Two-minute structured answers using PREP (Point, Reason, Example, Point) · common interview questions · describing a chart or numbers · summarising an article aloud |
| 3 | Impromptu talks using frameworks (problem → solution → benefit; past → present → future) · handling tough or hostile questions · paraphrasing on the spot · cutting fillers and hesitation |
| 4 | Persuasive talks · live rebuttals · storytelling with impact · explaining a complex idea simply · improvised mini-presentations |

## Lessons: English concept cards

About 24 cards in a new **English** group in the Library, linked from exercises the same way as the reasoning and philosophy cards. Each card has:

- a short rule or explanation, with clear examples
- **a phrase bank** (new optional field `phrases`: a list of {situation, phrase}), from neutral to formal
- common mistakes, including those typical of particular first languages where that is useful
- a "say it naturally" list: stiff vs. natural versions of the same idea

Planned cards include:

- **Grammar:** tenses for work, articles, conditionals, polite modals, the passive, linking words, concision, hedging, register (formal ↔ informal)
- **Phrase banks:** small talk, clarifying, polite disagreement, meetings, email, presenting, negotiating, feedback, apologising, persuading
- **Speaking structures:** PREP, three-part structures, fillers and pausing, signposting a talk

## Engine changes needed

1. **Rubric dimensions per track.** The existing Speaking rubric (structure, depth, counterarguments…) doesn't fit grammar drills. English tracks get their own: *Accuracy*, *Vocabulary and phrasing*, *Natural expression*, *Clarity and structure*, *Fluency*, *Register*. The tracks will use the relevant subset. This needs an optional `dims` field on a track, used in scoring and on the result screen.
2. **A model answer field.** Grammar drills need correct answers. A new optional `model` field on exercises holds one, shown only after the attempt, next to the key-point checklist. For drills, each key point is one item, so ticking the items you got right gives an honest score.
3. **A phrases field on concept cards,** shown as a phrase bank with situation labels, plus a "Phrase of the day" card on the Today screen.
4. **Slot D tracks:** *Impromptu talks* (existing), *Sentence structure*, *Phrases and vocabulary* and *Fluency*.

None of this changes existing exercise IDs or saved progress.

## Build order

| Step | Work | Output |
|---|---|---|
| E1 | Engine: track rubrics, model answers, phrase field, slot D tracks, Phrase of the day | Code only; existing content unchanged |
| E2 | Phrases and vocabulary: 10 phrase-bank cards plus 16 exercises | The most immediately useful part |
| E3 | Sentence structure: 9 grammar cards plus 16 exercises, each answer checked | Grammar in use |
| E4 | Fluency and speaking: 5 cards plus 16 drills | Speaking practice |
| E5 | Checks: every model answer and correction reviewed, typecheck and lint, rotation simulation, browser test on a phone-sized screen | Ready to use |

Total: about 24 cards and 48 exercises. After this, the plan returns to Phase 3 (psychology, power and office politics) and Phase 4 (emotional intelligence).

## Limits of a static app

- **No automatic marking.** Without AI, the app can't mark free speech or writing. It compensates with tight checklists, model answers and drills with single correct answers where possible.
- **No pronunciation feedback.** The app can't hear the learner. Pronunciation is limited to guidance on stress and intonation, plus self-recording against a checklist. Speech recognition or AI feedback could be added later if you want it.
