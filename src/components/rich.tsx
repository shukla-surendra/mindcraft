import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../lib/theme';
import { P } from './ui';

type Line = { mark?: string; text: string };

// Content is plain text. Numbered questions ("1. …"), bullets ("• …") and answer rows
// ("1. work  2. am working") become a list with hanging markers; everything else is a paragraph.
export function parseLines(src: string): Line[] {
  return src.split('\n').flatMap((raw): Line[] => {
    const line = raw.trim();
    if (!line) return [];
    const parts = line.split(/\s{2,}(?=\d{1,2}[.\s])/);
    if (parts.length > 1) {
      return parts.map((p) => {
        const m = p.match(/^(\d{1,2})\.?\s+(.*)$/);
        return m ? { mark: m[1], text: m[2] } : { text: p };
      });
    }
    const m = line.match(/^(\d{1,2})\.\s+(.*)$/) || line.match(/^(•)\s*(.*)$/);
    return [m ? { mark: m[1], text: m[2] } : { text: line }];
  });
}

export function Rich({ children, size = 16 }: { children: string; size?: number }) {
  const t = useTheme();
  const lines = parseLines(children);
  return (
    <View>
      {lines.map((l, i) => {
        const gap = i === 0 ? 0 : l.mark && lines[i - 1].mark ? 8 : 12;
        return l.mark ? (
          <View key={i} style={[s.row, { marginTop: gap }]}>
            <Text style={[s.mark, { color: t.bar, fontSize: size, lineHeight: size * 1.55 }]}>{l.mark}</Text>
            <P size={size} style={s.text}>{l.text}</P>
          </View>
        ) : <P key={i} size={size} style={{ marginTop: gap }}>{l.text}</P>;
      })}
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  mark: { fontWeight: '700', minWidth: 20, fontVariant: ['tabular-nums'] },
  text: { flex: 1 },
});
