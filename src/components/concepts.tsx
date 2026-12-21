import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { conceptsOf } from '../lib/content';
import { useTheme } from '../lib/theme';
import { Card, Label, P } from './ui';

export function ConceptChip({ id, title }: { id: string; title: string }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push(`/concept/${id}`)}
      style={({ pressed }) => [s.chip, { borderColor: t.bar, backgroundColor: t.soft, opacity: pressed ? 0.75 : 1 }]}>
      <Text style={{ color: t.bar, fontWeight: '600', fontSize: 14 }}>{title}</Text>
    </Pressable>
  );
}

// Shown only after an attempt, so the cards never hint at the answer beforehand.
export function ConceptLinks({ ids }: { ids?: string[] }) {
  const list = conceptsOf(ids);
  if (!list.length) return null;
  return (
    <Card>
      <Label>Concepts practised</Label>
      <P muted size={14} style={{ marginBottom: 10 }}>Read the cards for the ideas behind this exercise.</P>
      <View style={s.wrap}>{list.map((c) => <ConceptChip key={c.id} id={c.id} title={c.title} />)}</View>
    </Card>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, minHeight: 38, justifyContent: 'center' },
});
