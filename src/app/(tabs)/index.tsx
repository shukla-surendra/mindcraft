import { router } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Btn, Card, H, Label, P, ScoreBar } from '../../components/ui';
import { getExercise, LEVELS, phraseOfDay, trackMeta, trackOf, TYPES } from '../../lib/content';
import { attemptOn, displayStreak, finishSession, sessionAvg, startSession, today, todaysSession } from '../../lib/engine';
import { useStore } from '../../lib/store';
import { serif, useTheme } from '../../lib/theme';

export default function Today() {
  const t = useTheme();
  const top = useSafeAreaInsets().top;
  const { state, ready, update } = useStore();
  const ses = todaysSession(state);
  const level = ses ? ses.level : state.level;
  const day = ses ? ses.day : state.sessions.filter((x) => x.done).length + 1;
  const avg = ses ? sessionAvg(state, ses) : null;
  const doneCount = ses ? ses.ids.filter((id) => attemptOn(state, id, ses.date)).length : 0;
  const next = ses ? ses.ids.find((id) => !attemptOn(state, id, ses.date)) : undefined;
  const streak = displayStreak(state);

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={{ paddingBottom: 40 }}>
      <View style={[st.band, { backgroundColor: t.band, paddingTop: top + 24 }]}>
        <View style={st.wrap}>
          <View style={st.brand}>
            <Image source={require('../../../assets/logo-mark.png')} style={st.logo} accessibilityLabel="MINDCRAFT logo" />
            <H size={40} color="#fff">MINDCRAFT</H>
          </View>
          <Text style={st.sub}>Daily intellectual training, 30 to 40 minutes</Text>
          <View style={st.meta}>
            <Meta k="Session" v={`Day ${day}`} />
            <Meta k="Level" v={`${level} · ${LEVELS[level - 1].name}`} />
            <Meta k="Streak" v={`${streak} ${streak === 1 ? 'day' : 'days'}`} />
            <Meta k="Today" v={avg == null ? '–' : avg.toFixed(1)} />
          </View>
          {ses ? (
            <View style={st.track}>
              {ses.ids.map((id, i) => {
                const a = attemptOn(state, id, ses.date);
                const cur = id === next;
                return (
                  <Pressable key={id} onPress={() => router.push(`/exercise/${id}`)} accessibilityRole="button" accessibilityLabel={`Exercise ${TYPES[i].id}, ${TYPES[i].name}`}
                    style={[st.seg, { backgroundColor: cur ? '#fff' : a ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.12)' }]}>
                    <Text style={[st.segL, { color: cur ? t.acc : '#fff' }]}>{TYPES[i].id}</Text>
                    <Text style={{ color: cur ? '#14161f' : '#fff', fontSize: 12 }}>{a ? a.score.toFixed(1) : `${TYPES[i].min}m`}</Text>
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </View>
      </View>

      <View style={[st.wrap, { padding: 18, gap: 16 }]}>
        {!ready ? <P muted>Loading your progress…</P> : !ses ? (
          <Card soft>
            <H size={28}>Day {day} is ready</H>
            <P style={{ marginTop: 8 }}>Six exercises at Level {state.level}, {LEVELS[state.level - 1].name}. Exercises you scored below 6 come back for review after 3, 7 and 15 days. Topics you’ve already covered aren’t repeated until the library runs out.</P>
            <View style={{ marginTop: 10, gap: 4 }}>
              {TYPES.map((x) => <P key={x.id} muted size={15}>{x.id} · {x.long} · {x.min} min</P>)}
            </View>
            <Btn label="Start today's session" onPress={() => update(startSession)} style={{ marginTop: 16, alignSelf: 'flex-start' }} />
          </Card>
        ) : (
          <>
            {ses.done && ses.summary ? (
              <Card style={{ backgroundColor: t.band, borderWidth: 0 }}>
                <H size={28} color="#fff">Session complete</H>
                <Text style={[st.sum, { fontSize: 44, fontFamily: serif }]}>{ses.summary.avg.toFixed(1)}</Text>
                <Text style={st.sum}>Average across exercises A to E</Text>
                <Text style={[st.sum, { marginTop: 10 }]}>{ses.summary.note}</Text>
                <Text style={[st.sum, { marginTop: 10, opacity: 0.85 }]}>Come back tomorrow for Day {day + 1}. Your watch list and review queue are on the Progress tab.</Text>
              </Card>
            ) : (
              <Card soft>
                <Label>{doneCount} of 6 done</Label>
                {next ? (
                  <>
                    <H size={26}>Next: {getExercise(next)!.title}</H>
                    <P muted style={{ marginTop: 4 }}>{TYPES.find((x) => x.id === getExercise(next)!.type)!.long}</P>
                    <Btn label={doneCount ? 'Continue' : 'Begin exercise A'} onPress={() => router.push(`/exercise/${next}`)} style={{ marginTop: 14, alignSelf: 'flex-start' }} />
                  </>
                ) : (
                  <>
                    <H size={26}>All six exercises done</H>
                    <Btn label="Finish session" onPress={() => update((s) => finishSession(s))} style={{ marginTop: 14, alignSelf: 'flex-start' }} />
                  </>
                )}
              </Card>
            )}
            <View style={{ gap: 10 }}>
              {ses.ids.map((id, i) => {
                const ex = getExercise(id)!;
                const a = attemptOn(state, id, ses.date);
                const review = (state.attempts[id] || []).some((x) => x.date < ses.date);
                return (
                  <Pressable key={id} onPress={() => router.push(`/exercise/${id}`)} accessibilityRole="button">
                    <Card>
                      <View style={st.row}>
                        <Text style={[st.letter, { color: id === next ? t.acc : t.bar }]}>{TYPES[i].id}</Text>
                        <View style={{ flex: 1 }}>
                          <Text style={{ color: t.mut, fontSize: 13 }}>{trackOf(ex) === 'core' ? TYPES[i].long : `${TYPES[i].name} · ${trackMeta(ex.type, trackOf(ex)).name}`} · {TYPES[i].min} min{review ? ' · review' : ''}</Text>
                          <Text style={{ color: t.ink, fontSize: 17, fontWeight: '600', marginTop: 2 }}>{ex.title}</Text>
                          {a ? <View style={[st.row, { marginTop: 8 }]}><ScoreBar value={a.score} /><Text style={{ color: t.ink, fontWeight: '700', width: 36, textAlign: 'right' }}>{a.score.toFixed(1)}</Text></View> : null}
                        </View>
                      </View>
                    </Card>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
        <PhraseOfDay />
      </View>
    </ScrollView>
  );
}

function PhraseOfDay() {
  const t = useTheme();
  const p = phraseOfDay(today());
  if (!p) return null;
  return (
    <Pressable onPress={() => router.push(`/concept/${p.concept.id}`)} accessibilityRole="button" accessibilityLabel={`Phrase of the day: ${p.say}`}>
      <Card>
        <Label>English phrase of the day · {p.use}</Label>
        <H size={22}>“{p.say}”</H>
        <Text style={{ color: t.bar, fontSize: 14, fontWeight: '600', marginTop: 8 }}>From: {p.concept.title} →</Text>
      </Card>
    </Pressable>
  );
}

function Meta({ k, v }: { k: string; v: string }) {
  return (
    <View style={{ minWidth: 120 }}>
      <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{k}</Text>
      <Text style={{ color: '#fff', fontFamily: serif, fontSize: 20 }}>{v}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  band: { paddingHorizontal: 18, paddingBottom: 22 },
  wrap: { width: '100%', maxWidth: 820, alignSelf: 'center' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logo: { width: 48, height: 48 },
  sub: { color: 'rgba(255,255,255,0.85)', marginTop: 4, fontSize: 15 },
  meta: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 18 },
  track: { flexDirection: 'row', gap: 6, marginTop: 20 },
  seg: { flex: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center', minHeight: 54 },
  segL: { fontFamily: serif, fontSize: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  letter: { fontFamily: serif, fontSize: 30, width: 30, textAlign: 'center' },
  sum: { color: '#fff', fontSize: 15, lineHeight: 22 },
});
