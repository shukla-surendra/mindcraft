import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, ScrollViewInstance, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Card, Check, H, Label, P, Rating, ScoreBar } from '../../components/ui';
import { ConceptLinks } from '../../components/concepts';
import { Rich } from '../../components/rich';
import { dimsFor, getExercise, isEnglish, isWritten, LEVELS, trackMeta, trackOf, typeMeta } from '../../lib/content';
import { Attempt, attemptOn, finishSession, nextEnglish, saveAttempt, setDraft, today, todaysSession } from '../../lib/engine';
import { useStore } from '../../lib/store';
import { serif, useTheme } from '../../lib/theme';

type Phase = 'answer' | 'review' | 'socratic' | 'result';
const mmss = (s: number) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

export default function ExerciseRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ExerciseView key={String(id)} id={String(id)} />;
}

function ExerciseView({ id }: { id: string }) {
  const t = useTheme();
  const { state, update } = useStore();
  const ex = getExercise(id);
  const date = today();
  const saved = attemptOn(state, id, date);
  const ses = todaysSession(state);
  const inSession = !!ses && ses.ids.includes(id);

  const [phase, setPhase] = useState<Phase>(saved ? 'result' : 'answer');
  const [answer, setAnswer] = useState(state.drafts[id] || '');
  const [covered, setCovered] = useState<number[]>([]);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [replies, setReplies] = useState<string[]>([]);
  const [reply, setReply] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    if (!running) return;
    const h = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(h);
  }, [running]);

  if (!ex) return <View style={{ padding: 20 }}><P>That exercise doesn’t exist.</P></View>;
  const meta = typeMeta(ex.type);
  const dims = dimsFor(ex);
  const talk = !isWritten(ex);
  const over = elapsed > meta.min * 60;
  const top = () => scroll.current?.scrollTo({ y: 0, animated: true });

  const onType = (v: string) => {
    setAnswer(v);
    if (!running && !elapsed) setRunning(true);
    update((s) => setDraft(s, id, v));
  };

  const finish = (allReplies: string[]) => {
    setRunning(false);
    update((s) => {
      let n = saveAttempt(s, id, { answer, replies: allReplies, covered, ratings, elapsed });
      const cur = todaysSession(n);
      if (cur && !cur.done && cur.ids.every((x) => attemptOn(n, x, date))) n = finishSession(n);
      return n;
    });
    setPhase('result');
    top();
  };

  const nextId = inSession ? ses!.ids.find((x) => x !== id && !attemptOn(state, x, date)) : undefined;
  const fIdx = replies.length;
  const allRated = dims.every((d) => ratings[d] != null);
  const view: Attempt | undefined = phase === 'result' ? attemptOn(state, id, date) : undefined;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: t.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: isEnglish(ex) ? trackMeta(ex.type, trackOf(ex)).name : `${ex.type} · ${meta.name}` }} />
      <ScrollView ref={scroll} contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
        <View style={st.kicker}>
          <Text style={{ color: t.mut, fontSize: 14, flex: 1 }}>{isEnglish(ex) ? ex.focus.charAt(0).toUpperCase() + ex.focus.slice(1) : `${meta.long}${trackOf(ex) !== 'core' ? ` · ${trackMeta(ex.type, trackOf(ex)).name}` : ''}`} · {ex.level ? `Level ${ex.level} ${LEVELS[ex.level - 1].name}` : 'Every level'}</Text>
          {phase === 'answer' ? (
            <Text style={{ color: over ? t.acc : t.ink, fontWeight: '700', fontVariant: ['tabular-nums'] }} onPress={() => setRunning(!running)}>
              {mmss(elapsed)} / {meta.min}:00 {running ? '❚❚' : '▶'}
            </Text>
          ) : null}
        </View>
        <H size={32} style={{ marginTop: 6, marginBottom: 14 }}>{ex.title}</H>
        <Rich size={17}>{ex.scenario}</Rich>
        <Card soft style={{ marginTop: 18 }}>
          <Label>Your tasks</Label>
          {ex.tasks.map((x, i) => <P key={i} style={{ marginBottom: 4 }}>{i + 1}. {x}</P>)}
        </Card>

        {phase === 'answer' ? (
          <View style={{ marginTop: 20 }}>
            <Label color={t.ink}>{talk ? 'Your talk, in one pass' : 'Your answer'}</Label>
            {talk ? <P muted size={14} style={{ marginBottom: 8 }}>Tip: use your keyboard’s microphone to dictate. {isEnglish(ex) ? 'Keep to the time in the task, and don’t stop to edit.' : 'Speak for 2 to 3 minutes without stopping to edit.'}</P> : null}
            <TextInput value={answer} onChangeText={onType} multiline placeholder="Think it through, then write. No hints until you've tried." placeholderTextColor={t.mut}
              style={[st.input, { color: t.ink, borderColor: t.line, backgroundColor: t.card }]} textAlignVertical="top" />
            <View style={st.bar}>
              <Btn label="Submit answer" disabled={!answer.trim()} onPress={() => { setRunning(false); setPhase('review'); top(); }} />
              <Text style={{ color: t.mut, fontSize: 14 }}>{words(answer)} words</Text>
            </View>
          </View>
        ) : null}

        {phase !== 'answer' && phase !== 'result' ? (
          <Card style={{ marginTop: 20 }}>
            <Label>Your answer · {words(answer)} words · {mmss(elapsed)}</Label>
            <P>{answer}</P>
            {replies.map((r, i) => r ? <View key={i} style={{ marginTop: 12 }}><Label>Follow-up {i + 1}: {ex.followups[i]}</Label><P>{r}</P></View> : null)}
          </Card>
        ) : null}

        {phase === 'review' ? (
          <View style={{ marginTop: 22, gap: 18 }}>
            <View>
              <H size={24}>Check your answer</H>
              <P muted style={{ marginTop: 4 }}>Tick only the points your answer actually made, not ones you thought of afterwards. This checklist counts for 60% of your score.</P>
              <View style={{ marginTop: 8 }}>
                {ex.keyPoints.map((k, i) => (
                  <Check key={i} label={k} on={covered.includes(i)} onPress={() => setCovered((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))} />
                ))}
              </View>
            </View>
            <View>
              <H size={24}>Rate yourself honestly</H>
              <P muted style={{ marginTop: 4 }}>7 is genuinely good. Save 9 and 10 for answers an expert would admire. Don’t reward yourself for confidence.</P>
              {dims.map((d) => (
                <View key={d} style={{ marginTop: 14 }}>
                  <Label color={t.ink}>{d}{ratings[d] ? ` · ${ratings[d]}` : ''}</Label>
                  <Rating value={ratings[d]} onChange={(v) => setRatings((r) => ({ ...r, [d]: v }))} />
                </View>
              ))}
            </View>
            <View style={st.bar}>
              <Btn label="Continue to the coach's questions" disabled={!allRated} onPress={() => { setPhase('socratic'); top(); }} />
              {!allRated ? <Text style={{ color: t.mut, fontSize: 14 }}>Rate every dimension to continue</Text> : null}
            </View>
          </View>
        ) : null}

        {phase === 'socratic' ? (
          <View style={{ marginTop: 22 }}>
            <Label color={t.acc}>Coach asks · {fIdx + 1} of {ex.followups.length}</Label>
            <H size={24}>{ex.followups[fIdx]}</H>
            <TextInput value={reply} onChangeText={setReply} multiline placeholder="Answer in a few sentences." placeholderTextColor={t.mut}
              style={[st.input, { minHeight: 120, marginTop: 12, color: t.ink, borderColor: t.line, backgroundColor: t.card }]} textAlignVertical="top" />
            <View style={st.bar}>
              <Btn label={fIdx + 1 < ex.followups.length ? 'Answer, next question' : 'Answer, see analysis'} disabled={!reply.trim()} onPress={() => {
                const r = [...replies, reply.trim()]; setReply('');
                if (r.length >= ex.followups.length) finish(r); else setReplies(r);
              }} />
              <Btn kind="plain" label="Skip" onPress={() => {
                const r = [...replies, '']; setReply('');
                if (r.length >= ex.followups.length) finish(r); else setReplies(r);
              }} />
            </View>
          </View>
        ) : null}

        {phase === 'result' && view ? (
          <View style={{ marginTop: 22, gap: 16 }}>
            <Card style={{ backgroundColor: t.band, borderWidth: 0 }}>
              <Text style={{ color: '#fff', fontSize: 13 }}>Your score</Text>
              <Text style={{ color: '#fff', fontFamily: serif, fontSize: 48 }}>{view.score.toFixed(1)}</Text>
              <Text style={{ color: '#fff', fontSize: 14, lineHeight: 20 }}>
                {view.covered.length} of {ex.keyPoints.length} key points covered · self-rating average {(Object.values(view.ratings).reduce((a, b) => a + b, 0) / Math.max(1, Object.values(view.ratings).length)).toFixed(1)}
                {view.score < 6 && ex.type !== 'F' ? ' · this one comes back for review in 3 days' : ''}
              </Text>
            </Card>
            <Card>
              <Label>Rubric</Label>
              {dims.map((d) => (
                <View key={d} style={st.dim}>
                  <Text style={{ color: t.ink, width: 170, fontSize: 14 }}>{d}</Text>
                  <ScoreBar value={view.ratings[d]} />
                  <Text style={{ color: t.ink, fontWeight: '700', width: 26, textAlign: 'right' }}>{view.ratings[d] ?? '–'}</Text>
                </View>
              ))}
            </Card>
            <Card>
              <Label>Key points</Label>
              {ex.keyPoints.map((k, i) => (
                <P key={i} size={15} style={{ marginBottom: 6, color: view.covered.includes(i) ? t.ink : t.acc }}>{view.covered.includes(i) ? '✓ ' : '✗ '}{k}</P>
              ))}
            </Card>
            {ex.model ? (
              <Card>
                <Label>Model answer</Label>
                <Rich>{ex.model}</Rich>
              </Card>
            ) : null}
            <Card soft>
              <H size={22}>Coach’s analysis</H>
              <P style={{ marginTop: 8 }}>{ex.analysis}</P>
            </Card>
            <ConceptLinks ids={ex.concepts} />
            <Card>
              <Label>Your answer · {words(view.answer)} words · {mmss(view.elapsed)}</Label>
              <P>{view.answer}</P>
              {view.replies.map((r, i) => r ? <View key={i} style={{ marginTop: 12 }}><Label>{ex.followups[i]}</Label><P>{r}</P></View> : null)}
            </Card>
            <View style={st.bar}>
              {nextId ? <Btn label="Next exercise" onPress={() => router.replace(`/exercise/${nextId}`)} /> : null}
              {isEnglish(ex) && !inSession ? <Btn label="Next English drill" onPress={() => router.replace(`/exercise/${nextEnglish(state, date, id).id}`)} /> : null}
              <Btn kind={nextId || isEnglish(ex) ? 'plain' : 'primary'} label={inSession ? 'Back to today' : 'Done'} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
              <Btn kind="plain" label="Try again" onPress={() => { setPhase('answer'); setAnswer(''); setCovered([]); setRatings({}); setReplies([]); setElapsed(0); top(); }} />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  page: { padding: 18, paddingBottom: 60, width: '100%', maxWidth: 820, alignSelf: 'center' },
  kicker: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  input: { minHeight: 220, borderWidth: 1, borderRadius: 12, padding: 14, fontSize: 16, lineHeight: 24 },
  bar: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 12 },
  dim: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 5 },
});
