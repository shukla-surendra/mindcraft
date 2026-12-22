import level1 from '../content/level1.json';
import level2 from '../content/level2.json';
import level3 from '../content/level3.json';
import level4 from '../content/level4.json';
import reflection from '../content/reflection.json';
import logicTrack from '../content/tracks/logic.json';
import biasTrack from '../content/tracks/biases.json';
import toolsTrack from '../content/tracks/thinking.json';
import indianTrack from '../content/tracks/indian.json';
import schoolsTrack from '../content/tracks/western.json';
import phrasesTrack from '../content/tracks/english-phrases.json';
import structureTrack from '../content/tracks/english-structure.json';
import fluencyTrack from '../content/tracks/english-fluency.json';
import officeTrack from '../content/tracks/office.json';
import projectsTrack from '../content/tracks/projects.json';
import clarityTrack from '../content/tracks/clarity.json';
import habitsTrack from '../content/tracks/habits.json';
import reasoningConcepts from '../content/concepts/reasoning.json';
import biasConcepts from '../content/concepts/biases.json';
import thinkingConcepts from '../content/concepts/thinking.json';
import indianConcepts from '../content/concepts/indian.json';
import westernConcepts from '../content/concepts/western.json';
import phraseConcepts from '../content/concepts/english-phrases.json';
import structureConcepts from '../content/concepts/english-structure.json';
import fluencyConcepts from '../content/concepts/english-fluency.json';
import officeConcepts from '../content/concepts/office.json';
import projectsConcepts from '../content/concepts/projects.json';
import influenceConcepts from '../content/concepts/influence.json';
import habitsConcepts from '../content/concepts/habits.json';

export type ExType = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export type Exercise = {
  id: string;
  type: ExType;
  level: number; // 0 for reflection prompts, which fit every level
  title: string;
  focus: string;
  scenario: string;
  tasks: string[];
  keyPoints: string[];
  followups: string[];
  analysis: string;
  track?: string; // omitted = the slot's original "core" track
  concepts?: string[]; // concept card ids this exercise practises
  model?: string; // a model answer, shown only after the attempt (English drills)
};

export type Concept = {
  id: string;
  domain: string;
  group: string;
  title: string;
  summary: string;
  explanation: string;
  evidence?: string; // how well established the research is (biases)
  example: string;
  keyIdeas?: string[]; // philosophy cards
  recognise?: string[];
  objections?: string[]; // philosophy cards
  pitfalls: string[];
  counter?: string[];
  phrases?: { use: string; say: string[] }[]; // phrase bank (English cards)
  natural?: { stiff: string; natural: string }[]; // stiff vs. natural versions (English cards)
  related: string[];
  sources: string;
};

export type TrackMeta = { id: string; name: string; about: string; dims?: string[] }; // dims override the slot's rubric

export type TypeMeta = { id: ExType; name: string; long: string; min: number; dims: string[]; tracks: TrackMeta[]; rotation?: string[] }; // rotation: track order by session, when not simply each track in turn

export const TYPES: TypeMeta[] = [
  { id: 'A', name: 'Critical reasoning', long: 'Critical reasoning', min: 7, dims: ['Logical consistency', 'Evidence quality', 'Assumption recognition', 'Alternative explanations', 'Counterarguments', 'Confidence calibration'], tracks: [{ id: 'core', name: 'Case studies', about: 'Real-world claims to test against evidence.' }, { id: 'logic', name: 'Logic & argument', about: 'Validity, conditionals, reconstruction, objections and burden of proof.' }, { id: 'biases', name: 'Bias spotting', about: 'Recognising and countering cognitive biases in decisions.' }, { id: 'tools', name: 'Thinking tools', about: 'First principles, second-order and systems thinking, inversion, base rates, Bayesian updating, expected value and scenarios.' }] },
  { id: 'B', name: 'Human nature', long: 'Human nature & social intelligence', min: 5, dims: ['Quality of observations', 'Recognition of uncertainty', 'Understanding of incentives', 'Alternative interpretations', 'Judgment'], tracks: [{ id: 'core', name: 'Social situations', about: 'Reading people and groups.' }, { id: 'office', name: 'Office dynamics', about: 'Credit, blame, silence, gossip, unclear authority and conflict at work.' }] },
  { id: 'C', name: 'Philosophy', long: 'Philosophical thinking', min: 5, dims: ['Clarity of position', 'Quality of reasoning', 'Assumption recognition', 'Engagement with opposition', 'Refinement'], tracks: [{ id: 'core', name: 'Philosophical questions', about: 'Positions, objections and refinement.' }, { id: 'indian', name: 'Indian philosophy', about: 'Nyaya, Vaisheshika, Samkhya, Yoga, Vedanta, Buddhist, Jain and Charvaka thought, the Arthashastra and the Gita.' }, { id: 'schools', name: 'Schools of thought', about: 'Stoicism, Epicureanism, ethics, existentialism, knowledge, mind, science and politics.' }] },
  { id: 'D', name: 'Speaking', long: 'Speaking & articulation', min: 7, dims: ['Structure', 'Clarity', 'Depth', 'Relevance', 'Examples', 'Counterarguments', 'Conciseness'], tracks: [{ id: 'core', name: 'Impromptu talks', about: 'Structured speaking on a prompt.' }, { id: 'phrases', name: 'English phrases', about: 'Natural phrases for meetings, email, disagreeing, presenting and negotiating.', dims: ['Natural expression', 'Vocabulary and phrasing', 'Register', 'Accuracy'] }, { id: 'structure', name: 'English grammar', about: 'Grammar in use: tenses, articles, conditionals, linking, concision and tone.', dims: ['Accuracy', 'Vocabulary and phrasing', 'Clarity and structure', 'Register'] }, { id: 'fluency', name: 'English speaking', about: 'Timed speaking drills: structure, pace, fewer fillers, persuasion.', dims: ['Fluency', 'Clarity and structure', 'Natural expression', 'Accuracy'] }, { id: 'clarity', name: 'Explain & influence', about: 'Answer first, structure, analogies, assertiveness and words at the right strength.', dims: ['Structure', 'Clarity', 'Fit to the listener', 'Reasoning', 'Tone', 'Conciseness'] }], rotation: ['core', 'phrases', 'structure', 'fluency', 'clarity', 'phrases', 'structure', 'fluency'] },
  { id: 'E', name: 'Strategy', long: 'Strategic & organizational intelligence', min: 5, dims: ['Objective clarity', 'Stakeholder understanding', 'Range of options', 'Risk analysis', 'Long-term consequences', 'Ethical judgment'], tracks: [{ id: 'core', name: 'Workplace strategy', about: 'Organisational dilemmas.' }, { id: 'projects', name: 'Projects & strategy', about: 'Real project failures and successes, estimates, incentives, stakeholders and competition.' }] },
  { id: 'F', name: 'Reflection', long: 'Intellectual reflection', min: 3, dims: ['Honesty', 'Specificity', 'Transfer to real life', 'Quality of action'], tracks: [{ id: 'core', name: 'Reflection', about: 'Looking back on your thinking.' }, { id: 'habits', name: 'Learning & habits', about: 'Retrieval, avoidance, pausing, decisions and how you treat people.' }] },
];

export const LEVELS = [
  { name: 'Foundation', about: 'Basic reasoning, simple arguments, common biases, basic philosophical questions and familiar social scenarios.' },
  { name: 'Intermediate', about: 'Multiple competing explanations, more complex arguments, conflicting interests, abstract questions and workplace ambiguity.' },
  { name: 'Advanced', about: 'Multi-layered reasoning, conflicting evidence, strategic trade-offs, complex ethical dilemmas and sophisticated counterarguments.' },
  { name: 'Expert', about: 'Ambiguous real-world situations, interdisciplinary analysis, long-term consequences, advanced debates and decisions under uncertainty.' },
];

export const ALL: Exercise[] = [...level1, ...level2, ...level3, ...level4, ...reflection, ...logicTrack, ...biasTrack, ...toolsTrack, ...indianTrack, ...schoolsTrack, ...phrasesTrack, ...structureTrack, ...fluencyTrack, ...officeTrack, ...projectsTrack, ...clarityTrack, ...habitsTrack] as Exercise[];
export const trackOf = (e: Exercise) => e.track || 'core';
const byId = new Map(ALL.map((e) => [e.id, e]));
export const getExercise = (id: string) => byId.get(id);
export const typeMeta = (t: ExType) => TYPES.find((x) => x.id === t)!;
export const trackMeta = (t: ExType, track: string) => typeMeta(t).tracks.find((x) => x.id === track) || typeMeta(t).tracks[0];

export const CONCEPTS: Concept[] = [...reasoningConcepts, ...biasConcepts, ...thinkingConcepts, ...indianConcepts, ...westernConcepts, ...phraseConcepts, ...structureConcepts, ...fluencyConcepts, ...officeConcepts, ...projectsConcepts, ...influenceConcepts, ...habitsConcepts] as Concept[];
const conceptById = new Map(CONCEPTS.map((c) => [c.id, c]));
export const getConcept = (id: string) => conceptById.get(id);
// Only ids that exist: cards may point at concepts planned for later phases.
export const conceptsOf = (ids: string[] = []) => ids.map(getConcept).filter((c): c is Concept => !!c);
export const exercisesFor = (conceptId: string) => ALL.filter((e) => e.concepts?.includes(conceptId));
// The rubric for an exercise: its track's own dimensions if it has them, else its slot's.
export const dimsFor = (e: Exercise) => trackMeta(e.type, trackOf(e)).dims || typeMeta(e.type).dims;
export const isWritten = (e: Exercise) => e.type !== 'D' || ['phrases', 'structure', 'clarity'].includes(trackOf(e));

// The English section: three skills, each a track in slot D plus its lesson cards.
export const ENGLISH_SKILLS = [
  { track: 'phrases', group: 'English: phrases', name: 'Phrases', icon: 'chatbubbles-outline', about: 'What to say in meetings, email, negotiations and small talk.' },
  { track: 'structure', group: 'English: grammar', name: 'Grammar', icon: 'create-outline', about: 'Correct, clear sentences: tenses, articles, conditionals, linking and tone.' },
  { track: 'fluency', group: 'English: speaking', name: 'Speaking', icon: 'mic-outline', about: 'Timed talks that build structure, steady pace and fewer fillers.' },
] as const;
export const isEnglish = (e: Exercise) => ENGLISH_SKILLS.some((k) => k.track === e.track);
export const englishDrills = (track?: string) => ALL.filter((e) => isEnglish(e) && (!track || e.track === track));

// One phrase a day from every phrase bank, the same for everyone on a given date.
export const PHRASES = CONCEPTS.flatMap((c) => (c.phrases || []).flatMap((p) => p.say.map((say) => ({ say, use: p.use, concept: c }))));
export function phraseOfDay(date: string) {
  if (!PHRASES.length) return undefined;
  const n = date.split('').reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  return PHRASES[n % PHRASES.length];
}
