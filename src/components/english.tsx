import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Concept, ENGLISH_SKILLS, exercisesFor, phraseOfDay, trackOf } from '../lib/content';
import { englishProgress, nextEnglish, today } from '../lib/engine';
import { useStore } from '../lib/store';
import { useTheme } from '../lib/theme';
import { Btn, Card, H, Label, P } from './ui';

// The way into English from the Today screen.
export function EnglishToday() {
  const t = useTheme();
  const { state } = useStore();
  const phrase = phraseOfDay(today());
  const next = nextEnglish(state);
  const p = englishProgress(state);
  return (
    <Card>
      <Pressable onPress={() => router.navigate('/english')} accessibilityRole="link" accessibilityLabel="Open the English section" style={s.head}>
        <Ionicons name="chatbubbles" size={22} color={t.bar} />
        <H size={24} style={{ flex: 1 }}>English</H>
        <Text style={{ color: t.mut, fontSize: 14 }}>{p.done} of {p.total} drills</Text>
        <Ionicons name="chevron-forward" size={18} color={t.mut} />
      </Pressable>
      {phrase ? (
        <Pressable onPress={() => router.push(`/concept/${phrase.concept.id}`)} accessibilityRole="link" accessibilityLabel={`Phrase of the day: ${phrase.say}`} style={{ paddingVertical: 10 }}>
          <Label>Phrase of the day · {phrase.use}</Label>
          <P size={18} style={{ fontWeight: '600' }}>“{phrase.say}”</P>
        </Pressable>
      ) : null}
      <View style={s.actions}>
        <Btn kind="plain" label="Practise a drill" onPress={() => router.push(`/exercise/${next.id}`)} />
        <Btn kind="plain" label="All lessons" onPress={() => router.navigate('/english')} />
      </View>
    </Card>
  );
}

export function PhraseList({ use, say }: { use: string; say: string[] }) {
  const t = useTheme();
  return (
    <View>
      <Text style={{ color: t.bar, fontSize: 14, fontWeight: '700', marginBottom: 2 }}>{use}</Text>
      {say.map((x, i) => (
        <View key={x} style={[s.phrase, { borderTopColor: t.line, borderTopWidth: i ? StyleSheet.hairlineWidth : 0 }]}>
          <P size={17}>{x}</P>
        </View>
      ))}
    </View>
  );
}

// Lesson body for English cards: what to say first, the full explanation last and folded away.
export function EnglishLesson({ c }: { c: Concept }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const drills = exercisesFor(c.id);
  // Prefer a drill from the card's own skill, then the easiest.
  const track = ENGLISH_SKILLS.find((k) => k.group === c.group)?.track;
  const drill = [...drills].sort((a, b) => Number(trackOf(b) === track) - Number(trackOf(a) === track) || a.level - b.level)[0];
  return (
    <>
      {drill ? <Btn label={`Practise: ${drill.title}`} onPress={() => router.push(`/exercise/${drill.id}`)} style={{ alignSelf: 'flex-start' }} /> : null}
      {c.phrases?.length ? (
        <Card>
          <H size={22} style={{ marginBottom: 12 }}>Phrases to use</H>
          <View style={{ gap: 18 }}>{c.phrases.map((p) => <PhraseList key={p.use} use={p.use} say={p.say} />)}</View>
        </Card>
      ) : null}
      {c.keyIdeas?.length ? (
        <Card soft>
          <H size={22} style={{ marginBottom: 10 }}>{c.phrases?.length ? 'What to remember' : 'The rules'}</H>
          <View style={{ gap: 8 }}>{c.keyIdeas.map((x) => <Point key={x} icon="checkmark" color={t.bar} text={x} />)}</View>
        </Card>
      ) : null}
      {c.natural?.length ? (
        <Card>
          <H size={22} style={{ marginBottom: 4 }}>Say it naturally</H>
          {c.natural.map((n, i) => (
            <View key={n.stiff} style={[s.pair, { borderTopColor: t.line, borderTopWidth: i ? StyleSheet.hairlineWidth : 0 }]}>
              <Text style={[s.tag, { color: t.mut }]}>Instead of</Text>
              <P muted>{n.stiff}</P>
              <Text style={[s.tag, { color: t.bar, marginTop: 6 }]}>Say</Text>
              <P size={17} style={{ fontWeight: '600' }}>{n.natural}</P>
            </View>
          ))}
        </Card>
      ) : null}
      <Card soft>
        <H size={22} style={{ marginBottom: 8 }}>In use</H>
        <P>{c.example}</P>
      </Card>
      <Card>
        <H size={22} style={{ marginBottom: 10 }}>Common mistakes</H>
        <View style={{ gap: 8 }}>{c.pitfalls.map((x) => <Point key={x} icon="close" color={t.acc} text={x} />)}</View>
      </Card>
      <Card>
        <Pressable onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={s.head}>
          <H size={22} style={{ flex: 1 }}>Full explanation</H>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={t.mut} />
        </Pressable>
        {open ? <P style={{ marginTop: 8 }}>{c.explanation}</P> : null}
      </Card>
    </>
  );
}

function Point({ icon, color, text }: { icon: 'checkmark' | 'close'; color: string; text: string }) {
  return (
    <View style={s.point}>
      <Ionicons name={icon} size={18} color={color} style={{ marginTop: 3 }} />
      <P style={{ flex: 1 }}>{text}</P>
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  phrase: { paddingVertical: 8 },
  pair: { paddingVertical: 12 },
  tag: { fontSize: 13, fontWeight: '700' },
  point: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
});
