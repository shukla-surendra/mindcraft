import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, H, P } from '../../components/ui';
import { ALL, LEVELS, TYPES } from '../../lib/content';
import { lastAttempt } from '../../lib/engine';
import { useStore } from '../../lib/store';
import { useTheme } from '../../lib/theme';

const FILTERS = [1, 2, 3, 4, 0];

export default function Library() {
  const t = useTheme();
  const { state } = useStore();
  const [lv, setLv] = useState(state.level);
  const [q, setQ] = useState('');
  const term = q.trim().toLowerCase();
  const list = ALL.filter((e) => e.level === lv && (!term || (e.title + ' ' + e.focus + ' ' + e.scenario).toLowerCase().includes(term)));

  return (
    <ScrollView style={{ backgroundColor: t.bg }} contentContainerStyle={st.page} keyboardShouldPersistTaps="handled">
      <P muted size={15}>All {ALL.length} exercises. Practise any of them outside your daily session; scores still count toward your progress.</P>
      <View style={st.filters}>
        {FILTERS.map((l) => {
          const on = l === lv;
          return (
            <Pressable key={l} onPress={() => setLv(l)} accessibilityRole="button" accessibilityState={{ selected: on }}
              style={[st.chip, { backgroundColor: on ? t.bar : t.card, borderColor: on ? t.bar : t.line }]}>
              <Text style={{ color: on ? '#fff' : t.ink, fontWeight: '600' }}>{l ? `${l} · ${LEVELS[l - 1].name}` : 'Reflection'}</Text>
            </Pressable>
          );
        })}
      </View>
      <TextInput value={q} onChangeText={setQ} placeholder="Search titles and topics" placeholderTextColor={t.mut}
        style={[st.search, { color: t.ink, borderColor: t.line, backgroundColor: t.card }]} />
      {TYPES.map((type) => {
        const items = list.filter((e) => e.type === type.id);
        if (!items.length) return null;
        return (
          <View key={type.id} style={{ gap: 8 }}>
            <H size={22} style={{ marginTop: 8 }}>{type.id} · {type.long}</H>
            {items.map((e) => {
              const a = lastAttempt(state, e.id);
              const due = state.review[e.id];
              return (
                <Pressable key={e.id} onPress={() => router.push(`/exercise/${e.id}`)} accessibilityRole="button">
                  <Card>
                    <View style={st.row}>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: t.ink, fontSize: 16, fontWeight: '600' }}>{e.title}</Text>
                        <Text style={{ color: t.mut, fontSize: 13, marginTop: 2 }}>{e.focus}{due ? ' · in review' : ''}</Text>
                      </View>
                      <Text style={{ color: a ? (a.score < 6 ? t.acc : t.ink) : t.mut, fontWeight: '700' }}>{a ? a.score.toFixed(1) : 'new'}</Text>
                    </View>
                  </Card>
                </Pressable>
              );
            })}
          </View>
        );
      })}
      {!list.length ? <P muted>No exercises match that search.</P> : null}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  page: { padding: 18, gap: 12, paddingBottom: 48, width: '100%', maxWidth: 820, alignSelf: 'center' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  search: { borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, minHeight: 46, fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
