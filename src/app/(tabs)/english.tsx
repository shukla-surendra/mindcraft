import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Card, H, P, ScoreBar } from '../../components/ui';
import { CONCEPTS, ENGLISH_SKILLS, englishDrills, LEVELS, PHRASES, trackMeta, trackOf } from '../../lib/content';
import { englishProgress, lastAttempt, nextEnglish } from '../../lib/engine';
import { useStore } from '../../lib/store';
import { useTheme } from '../../lib/theme';

export default function English() {
  const t = useTheme();
  const { state } = useStore();
  const [track, setTrack] = useState<(typeof ENGLISH_SKILLS)[number]['track']>('phrases');
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const found = term ? PHRASES.filter((p) => `${p.say} ${p.use} ${p.concept.title}`.toLowerCase().includes(term)) : [];
  const next = nextEnglish(state);
  const again = !!lastAttempt(state, next.id);
  const all = englishProgress(state);
  const skill = ENGLISH_SKILLS.find((k) => k.track === track)!;
  const lessons = CONCEPTS.filter((c) => c.group === skill.group);
  const drills = englishDrills(track);

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
      <Card style={{ backgroundColor: t.band, borderWidth: 0 }}>
        <Text style={st.on}>{again ? 'Practise again' : 'Next drill'} · {trackMeta('D', trackOf(next)).name} · Level {next.level}</Text>
        <H size={28} color="#fff" style={{ marginTop: 4 }}>{next.title}</H>
        <Text style={[st.on, { marginTop: 4 }]}>{cap(next.focus)}</Text>
        <Btn kind="light" label="Start drill" onPress={() => router.push(`/exercise/${next.id}`)} style={{ marginTop: 14, alignSelf: 'flex-start' }} />
        <Text style={[st.on, { marginTop: 14 }]}>{all.done} of {all.total} drills done{all.avg != null ? ` · average ${all.avg.toFixed(1)}` : ''}</Text>
      </Card>

      <View style={[st.search, { borderColor: t.line, backgroundColor: t.card }]}>
        <Ionicons name="search" size={18} color={t.mut} />
        <TextInput value={q} onChangeText={setQ} placeholder={`Search ${PHRASES.length} phrases, e.g. disagree`} placeholderTextColor={t.mut}
          accessibilityLabel="Search phrases" style={[st.input, { color: t.ink }]} />
        {q ? (
          <Pressable onPress={() => setQ('')} accessibilityRole="button" accessibilityLabel="Clear search" hitSlop={12}>
            <Ionicons name="close-circle" size={20} color={t.mut} />
          </Pressable>
        ) : null}
      </View>

      {term ? (
        found.length ? (
          <Rows>
            {found.map((p, i) => (
              <Row key={`${p.concept.id}-${p.use}-${p.say}`} first={!i} title={p.say} sub={`${p.concept.title} · ${p.use}`} onPress={() => router.push(`/concept/${p.concept.id}`)} />
            ))}
          </Rows>
        ) : <P muted>No phrases match “{q.trim()}”. Try a situation, such as “email”, “apologise” or “meeting”.</P>
      ) : (
        <>
          <View style={st.skills} accessibilityRole="tablist">
            {ENGLISH_SKILLS.map((k) => {
              const on = k.track === track;
              const p = englishProgress(state, k.track);
              return (
                <Pressable key={k.track} onPress={() => setTrack(k.track)} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={`${k.name}, ${p.done} of ${p.total} drills done`}
                  style={[st.skill, { backgroundColor: on ? t.soft : t.card, borderColor: on ? t.bar : t.line }]}>
                  <Ionicons name={k.icon} size={22} color={on ? t.bar : t.mut} />
                  <Text style={{ color: t.ink, fontSize: 15, fontWeight: '700' }}>{k.name}</Text>
                  <View style={st.bar}><ScoreBar value={p.done} max={p.total} low={0} /></View>
                  <Text style={{ color: t.mut, fontSize: 12 }}>{p.done} of {p.total}</Text>
                </Pressable>
              );
            })}
          </View>
          <P muted size={15}>{skill.about}</P>

          <H size={24} style={{ marginTop: 6 }}>Lessons</H>
          <Rows>
            {lessons.map((c, i) => <Row key={c.id} first={!i} title={c.title} sub={c.summary} onPress={() => router.push(`/concept/${c.id}`)} />)}
          </Rows>

          <H size={24} style={{ marginTop: 10 }}>Drills</H>
          {LEVELS.map((l, i) => {
            const items = drills.filter((e) => e.level === i + 1);
            return (
              <View key={l.name} style={{ gap: 8 }}>
                <Text style={{ color: t.mut, fontSize: 14, fontWeight: '600' }}>Level {i + 1} · {l.name}{i + 1 === state.level ? ' · your level' : ''}</Text>
                <Rows>
                  {items.map((e, n) => <Row key={e.id} first={!n} title={e.title} sub={cap(e.focus)} score={lastAttempt(state, e.id)?.score} onPress={() => router.push(`/exercise/${e.id}`)} />)}
                </Rows>
              </View>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);

function Rows({ children }: { children: ReactNode }) {
  return <Card style={{ paddingVertical: 4, paddingHorizontal: 0 }}>{children}</Card>;
}

function Row({ title, sub, score, first, onPress }: { title: string; sub: string; score?: number; first: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={({ pressed }) => [st.row, { borderTopColor: t.line, borderTopWidth: first ? 0 : StyleSheet.hairlineWidth, opacity: pressed ? 0.6 : 1 }]}>
      <View style={{ flex: 1 }}>
        <Text style={{ color: t.ink, fontSize: 16, lineHeight: 22, fontWeight: '600' }}>{title}</Text>
        <Text numberOfLines={2} style={{ color: t.mut, fontSize: 14, lineHeight: 20, marginTop: 1 }}>{sub}</Text>
      </View>
      {score != null ? <Text style={{ color: score < 6 ? t.acc : t.ink, fontWeight: '700' }}>{score.toFixed(1)}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={t.mut} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  page: { padding: 18, gap: 14, paddingBottom: 48, width: '100%', maxWidth: 820, alignSelf: 'center' },
  on: { color: '#fff', fontSize: 14, lineHeight: 20 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 4, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14 },
  input: { flex: 1, minHeight: 46, fontSize: 16, paddingHorizontal: 6 },
  skills: { flexDirection: 'row', gap: 8 },
  skill: { flex: 1, borderWidth: 1, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 10, gap: 5 },
  bar: { flexDirection: 'row' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12, minHeight: 56 },
});
