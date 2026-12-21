import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import { serif, useTheme } from '../lib/theme';

export function H({ children, size = 30, color, style }: { children: ReactNode; size?: number; color?: string; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontFamily: serif, fontSize: size, lineHeight: size * 1.12, color: color ?? t.ink }, style]}>{children}</Text>;
}

export function P({ children, muted, size = 16, style }: { children: ReactNode; muted?: boolean; size?: number; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  return <Text style={[{ fontSize: size, lineHeight: size * 1.55, color: muted ? t.mut : t.ink }, style]}>{children}</Text>;
}

export function Btn({ label, onPress, kind = 'primary', disabled, style }: { label: string; onPress: () => void; kind?: 'primary' | 'plain' | 'light'; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.bar : kind === 'light' ? '#ffffff' : t.card;
  const fg = kind === 'primary' ? '#ffffff' : kind === 'light' ? '#14161f' : t.ink;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, borderColor: kind === 'plain' ? t.line : bg, opacity: disabled ? 0.45 : pressed ? 0.8 : 1 }, style]}>
      <Text style={{ color: fg, fontWeight: '600', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style, soft }: { children: ReactNode; style?: StyleProp<ViewStyle>; soft?: boolean }) {
  const t = useTheme();
  return <View style={[s.card, soft ? { backgroundColor: t.soft } : { backgroundColor: t.card, borderColor: t.line, borderWidth: 1 }, style]}>{children}</View>;
}

export function ScoreBar({ value, max = 10, low = 5 }: { value: number | null | undefined; max?: number; low?: number }) {
  const t = useTheme();
  const v = value == null ? 0 : Math.max(0, Math.min(max, value));
  return (
    <View style={[s.track, { backgroundColor: t.line }]}>
      <View style={{ width: `${(v / max) * 100}%`, height: '100%', borderRadius: 5, backgroundColor: value != null && value < low ? t.acc : t.bar }} />
    </View>
  );
}

export function Label({ children, color }: { children: ReactNode; color?: string }) {
  const t = useTheme();
  return <Text style={{ fontSize: 13, fontWeight: '600', color: color ?? t.mut, marginBottom: 6 }}>{children}</Text>;
}

export function Rating({ value, onChange }: { value?: number; onChange: (v: number) => void }) {
  const t = useTheme();
  return (
    <View style={s.rating}>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => {
        const on = value === n;
        return (
          <Pressable key={n} accessibilityRole="button" accessibilityLabel={`Rate ${n} of 10`} accessibilityState={{ selected: on }} onPress={() => onChange(n)}
            style={[s.chip, { borderColor: on ? t.bar : t.line, backgroundColor: on ? t.bar : t.card }]}>
            <Text style={{ color: on ? '#fff' : t.ink, fontWeight: '600', fontSize: 14 }}>{n}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Check({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={onPress} style={s.check}>
      <View style={[s.box, { borderColor: on ? t.bar : t.mut, backgroundColor: on ? t.bar : 'transparent' }]}>
        {on ? <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700' }}>✓</Text> : null}
      </View>
      <Text style={{ flex: 1, color: t.ink, fontSize: 15, lineHeight: 22 }}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: { minHeight: 46, paddingHorizontal: 18, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: 14, padding: 18 },
  track: { height: 10, borderRadius: 5, overflow: 'hidden', flex: 1 },
  rating: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { width: 40, height: 40, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  check: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 8, minHeight: 44 },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
});
