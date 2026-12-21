import level1 from '../content/level1.json';
import level2 from '../content/level2.json';
import level3 from '../content/level3.json';
import level4 from '../content/level4.json';
import reflection from '../content/reflection.json';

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
};

export type TypeMeta = { id: ExType; name: string; long: string; min: number; dims: string[] };

export const TYPES: TypeMeta[] = [
  { id: 'A', name: 'Critical reasoning', long: 'Critical reasoning', min: 7, dims: ['Logical consistency', 'Evidence quality', 'Assumption recognition', 'Alternative explanations', 'Counterarguments', 'Confidence calibration'] },
  { id: 'B', name: 'Human nature', long: 'Human nature & social intelligence', min: 5, dims: ['Quality of observations', 'Recognition of uncertainty', 'Understanding of incentives', 'Alternative interpretations', 'Judgment'] },
  { id: 'C', name: 'Philosophy', long: 'Philosophical thinking', min: 5, dims: ['Clarity of position', 'Quality of reasoning', 'Assumption recognition', 'Engagement with opposition', 'Refinement'] },
  { id: 'D', name: 'Speaking', long: 'Speaking & articulation', min: 7, dims: ['Structure', 'Clarity', 'Depth', 'Relevance', 'Examples', 'Counterarguments', 'Conciseness'] },
  { id: 'E', name: 'Strategy', long: 'Strategic & organizational intelligence', min: 5, dims: ['Objective clarity', 'Stakeholder understanding', 'Range of options', 'Risk analysis', 'Long-term consequences', 'Ethical judgment'] },
  { id: 'F', name: 'Reflection', long: 'Intellectual reflection', min: 3, dims: ['Honesty', 'Specificity', 'Transfer to real life', 'Quality of action'] },
];

export const LEVELS = [
  { name: 'Foundation', about: 'Basic reasoning, simple arguments, common biases, basic philosophical questions and familiar social scenarios.' },
  { name: 'Intermediate', about: 'Multiple competing explanations, more complex arguments, conflicting interests, abstract questions and workplace ambiguity.' },
  { name: 'Advanced', about: 'Multi-layered reasoning, conflicting evidence, strategic trade-offs, complex ethical dilemmas and sophisticated counterarguments.' },
  { name: 'Expert', about: 'Ambiguous real-world situations, interdisciplinary analysis, long-term consequences, advanced debates and decisions under uncertainty.' },
];

export const ALL: Exercise[] = [...level1, ...level2, ...level3, ...level4, ...reflection] as Exercise[];
const byId = new Map(ALL.map((e) => [e.id, e]));
export const getExercise = (id: string) => byId.get(id);
export const typeMeta = (t: ExType) => TYPES.find((x) => x.id === t)!;
