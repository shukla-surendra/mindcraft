import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Btn, Card, H, Label, P, ScoreBar } from '../../components/ui';
import { getExercise, LEVELS } from '../../lib/content';
import { conceptStats, dimensionAverages, displayStreak, fmtDate, sessionAvg, setLevel, today, typeAverages } from '../../lib/engine';
import { useStore } from '../../lib/store';
import { serif, useTheme } from '../../lib/theme';

export default function Progress() {
  const t = useTheme();
  const { state, update, reset } = useStore();
  const [confirm, setConfirm] = useState(false);
  const L = state.level;
  const dims = dimensionAverages(state).filter((d) => d.avg < 6.5).slice(0, 6);
  const weak = conceptStats(state).filter((x) => x.avg != null && x.avg < 6.5).sort((a, b) => a.avg! - b.avg!).slice(0, 6);
  const types = typeAverages(state);
  const done = state.sessions.filter((s) => s.done);
  const queue = Object.entries(state.review).sort((a, b) => a[1].due.localeCompare(b[1].due));
  const d0 = today();

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={st.page}>
      <Card soft>
        <Label>Current level</Label>
        <H size={34}>{L} · {LEVELS[L - 1].name}</H>
        <View style={st.lv}>
          {[1, 2, 3, 4].map((i) => <View key={i} style={[st.lvSeg, { backgroundColor: i < L ? t.bar : i === L ? t.acc : t.line }]} />)}
        </View>
        <P muted size={15}>{LEVELS[L - 1].about}</P>
        <P size={15} style={{ marginTop: 8 }}>You move up after three sessions in a row at this level averaging 7.5 or more, with no exercise below 6. You step back after two sessions in a row averaging below 4.5.</P>
        <View style={st.bar}>
          <Btn kind="plain" label="Easier" disabled={L <= 1} onPress={() => update((s) => setLevel(s, s.level - 1))} />
          <Btn kind="plain" label="Harder" disabled={L >= 4} onPress={() => update((s) => setLevel(s, s.level + 1))} />
        </View>
        <P muted size={13} style={{ marginTop: 6 }}>Changing the level by hand applies from your next session.</P>
      </Card>

      <View style={st.stats}>
        <Stat k="Sessions" v={String(done.length)} />
        <Stat k="Streak" v={String(displayStreak(state))} />
        <Stat k="In review" v={String(queue.length)} />
      </View>

      <Card>
        <H size={22}>By exercise</H>
        <View style={{ marginTop: 10, gap: 10 }}>
          {types.map(({ type, avg, n }) => (
            <View key={type.id} style={st.row}>
              <Text style={{ color: t.ink, width: 150, fontSize: 14 }}>{type.id} · {type.name}</Text>
              <ScoreBar value={avg} low={6} />
              <Text style={{ color: t.ink, fontWeight: '700', width: 34, textAlign: 'right' }}>{avg == null ? '–' : avg.toFixed(1)}</Text>
              <Text style={{ color: t.mut, width: 28, fontSize: 12, textAlign: 'right' }}>×{n}</Text>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <H size={22}>Watch list</H>
        <P muted size={14} style={{ marginTop: 2 }}>Your lowest self-rated dimensions over recent exercises. Target one in your next session.</P>
        <View style={{ marginTop: 10, gap: 10 }}>
          {dims.length ? dims.map((d) => (
            <View key={d.dim} style={st.row}>
              <Text style={{ color: t.ink, flex: 1, fontSize: 15 }}>{d.dim}</Text>
              <Text style={{ color: t.acc, fontWeight: '700' }}>{d.avg.toFixed(1)}</Text>
            </View>
          )) : <P muted size={15}>Nothing below 6.5 yet. Complete a few exercises and your weak spots will show here.</P>}
        </View>
      </Card>

      <Card>
        <H size={22}>Concepts to revisit</H>
        <P muted size={14} style={{ marginTop: 2 }}>Concepts where your linked exercises average below 6.5. Tap one to read the card again.</P>
        <View style={{ marginTop: 10, gap: 10 }}>
          {weak.length ? weak.map(({ concept: c, avg }) => (
            <Pressable key={c.id} onPress={() => router.push(`/concept/${c.id}`)} accessibilityRole="link" style={st.row}>
              <Text style={{ color: t.bar, flex: 1, fontSize: 15, fontWeight: '600' }}>{c.title}</Text>
              <Text style={{ color: t.acc, fontWeight: '700' }}>{avg!.toFixed(1)}</Text>
            </Pressable>
          )) : <P muted size={15}>No weak concepts yet. They appear once you’ve tried exercises linked to them.</P>}
        </View>
      </Card>

      <Card>
        <H size={22}>Review queue</H>
        <P muted size={14} style={{ marginTop: 2 }}>Exercises scored below 6 come back after 3, 7 and 15 days, until you score 8 or more.</P>
        <View style={{ marginTop: 10, gap: 8 }}>
          {queue.length ? queue.slice(0, 10).map(([id, r]) => (
            <Pressable key={id} onPress={() => router.push(`/exercise/${id}`)} style={st.row} accessibilityRole="button">
              <Text style={{ color: t.ink, flex: 1, fontSize: 15 }}>{getExercise(id)?.title}</Text>
              <Text style={{ color: r.due <= d0 ? t.acc : t.mut, fontSize: 14 }}>{r.due <= d0 ? 'due now' : fmtDate(r.due)}</Text>
            </Pressable>
          )) : <P muted size={15}>Empty.</P>}
        </View>
      </Card>

      <Card>
        <H size={22}>Past sessions</H>
        <View style={{ marginTop: 10, gap: 8 }}>
          {done.length ? [...done].reverse().slice(0, 30).map((s) => {
            const a = sessionAvg(state, s);
            return (
              <View key={s.date} style={st.row}>
                <Text style={{ color: t.ink, width: 120, fontSize: 14 }}>Day {s.day} · {fmtDate(s.date)}</Text>
                <Text style={{ color: t.mut, width: 26, fontSize: 13 }}>L{s.level}</Text>
                <ScoreBar value={a} low={6} />
                <Text style={{ color: t.ink, fontWeight: '700', width: 34, textAlign: 'right' }}>{a == null ? '–' : a.toFixed(1)}</Text>
              </View>
            );
          }) : <P muted size={15}>Your finished sessions will show here.</P>}
        </View>
      </Card>

      <View style={{ marginTop: 8 }}>
        {confirm ? (
          <Card>
            <P>Erase all sessions, scores and your level from this device? This can’t be undone.</P>
            <View style={st.bar}>
              <Btn label="Erase everything" onPress={() => { reset(); setConfirm(false); }} style={{ backgroundColor: t.acc, borderColor: t.acc }} />
              <Btn kind="plain" label="Cancel" onPress={() => setConfirm(false)} />
            </View>
          </Card>
        ) : <Btn kind="plain" label="Reset progress" onPress={() => setConfirm(true)} style={{ alignSelf: 'flex-start' }} />}
      </View>
    </ScrollView>
  );
}

function Stat({ k, v }: { k: string; v: string }) {
  const t = useTheme();
  return (
    <View style={[st.stat, { backgroundColor: t.card, borderColor: t.line }]}>
      <Text style={{ color: t.ink, fontFamily: serif, fontSize: 34 }}>{v}</Text>
      <Text style={{ color: t.mut, fontSize: 13 }}>{k}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  page: { padding: 18, gap: 16, paddingBottom: 48, width: '100%', maxWidth: 820, alignSelf: 'center' },
  lv: { flexDirection: 'row', gap: 4, marginVertical: 12 },
  lvSeg: { flex: 1, height: 8, borderRadius: 4 },
  bar: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, borderWidth: 1, borderRadius: 14, padding: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 32 },
});
