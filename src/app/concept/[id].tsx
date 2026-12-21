import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ConceptChip } from '../../components/concepts';
import { Card, H, Label, P } from '../../components/ui';
import { conceptsOf, exercisesFor, getConcept, trackMeta, trackOf, typeMeta } from '../../lib/content';
import { lastAttempt } from '../../lib/engine';
import { useStore } from '../../lib/store';
import { useTheme } from '../../lib/theme';

function List({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <Card>
      <Label>{title}</Label>
      {items.map((x, i) => <P key={i} size={15} style={{ marginBottom: 6 }}>• {x}</P>)}
    </Card>
  );
}

export default function ConceptScreen() {
  const t = useTheme();
  const { state } = useStore();
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = getConcept(String(id));
  if (!c) return <View style={{ padding: 20 }}><P>That concept doesn’t exist.</P></View>;
  const related = conceptsOf(c.related);
  const practise = exercisesFor(c.id);

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={st.page}>
      <Stack.Screen options={{ title: c.group }} />
      <Text style={{ color: t.mut, fontSize: 14 }}>{c.group}</Text>
      <H size={32} style={{ marginTop: 4 }}>{c.title}</H>
      <P size={18} style={{ fontWeight: '600' }}>{c.summary}</P>
      <P>{c.explanation}</P>
      {c.evidence ? <Card soft><Label>How well established</Label><P size={15}>{c.evidence}</P></Card> : null}
      <Card soft><Label>{c.domain === 'philosophy' ? 'In practice' : c.domain === 'english' ? 'Examples' : 'Example'}</Label><P size={15}>{c.example}</P></Card>
      <List title="Key ideas" items={c.keyIdeas} />
      {c.phrases?.length ? (
        <Card>
          <Label>Phrase bank</Label>
          {c.phrases.map((p) => (
            <View key={p.use} style={{ marginBottom: 12 }}>
              <Text style={{ color: t.mut, fontSize: 13, fontWeight: '600', marginBottom: 4 }}>{p.use}</Text>
              {p.say.map((s) => <P key={s} size={16} style={{ marginBottom: 2 }}>“{s}”</P>)}
            </View>
          ))}
        </Card>
      ) : null}
      {c.natural?.length ? (
        <Card>
          <Label>Say it naturally</Label>
          {c.natural.map((n) => (
            <View key={n.stiff} style={{ marginBottom: 10 }}>
              <P size={15} muted style={{ textDecorationLine: 'line-through' }}>{n.stiff}</P>
              <P size={15}>{n.natural}</P>
            </View>
          ))}
        </Card>
      ) : null}
      <List title="How to recognise it" items={c.recognise} />
      <List title="Main objections" items={c.objections} />
      <List title={c.domain === 'philosophy' ? 'Common misreadings' : 'Common mistakes'} items={c.pitfalls} />
      <List title="How to counter it" items={c.counter} />
      {related.length ? (
        <View>
          <Label>Related concepts</Label>
          <View style={st.wrap}>{related.map((r) => <ConceptChip key={r.id} id={r.id} title={r.title} />)}</View>
        </View>
      ) : null}
      {practise.length ? (
        <View style={{ gap: 8 }}>
          <Label>Practise it</Label>
          {practise.map((e) => {
            const a = lastAttempt(state, e.id);
            const tr = trackOf(e) === 'core' ? typeMeta(e.type).name : trackMeta(e.type, trackOf(e)).name;
            return (
              <Pressable key={e.id} accessibilityRole="button" onPress={() => router.push(`/exercise/${e.id}`)}>
                <Card style={{ paddingVertical: 14 }}>
                  <View style={st.row}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: t.ink, fontSize: 16, fontWeight: '600' }}>{e.title}</Text>
                      <Text style={{ color: t.mut, fontSize: 13, marginTop: 2 }}>{tr} · Level {e.level}</Text>
                    </View>
                    <Text style={{ color: a ? (a.score < 6 ? t.acc : t.ink) : t.mut, fontWeight: '700' }}>{a ? a.score.toFixed(1) : 'new'}</Text>
                  </View>
                </Card>
              </Pressable>
            );
          })}
        </View>
      ) : null}
      <P muted size={13}>Sources: {c.sources}</P>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  page: { padding: 18, gap: 14, paddingBottom: 60, width: '100%', maxWidth: 820, alignSelf: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
