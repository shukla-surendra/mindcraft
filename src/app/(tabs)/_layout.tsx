import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { ColorValue } from 'react-native';
import { useTheme } from '../../lib/theme';

type IconName = keyof typeof Ionicons.glyphMap;
function icon(name: IconName, outline: IconName) {
  return function TabIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
    return <Ionicons name={focused ? name : outline} size={size} color={color as string} />;
  };
}

export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: t.band },
        headerTintColor: '#ffffff',
        tabBarActiveTintColor: t.bar,
        tabBarInactiveTintColor: t.mut,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.line },
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', headerShown: false, tabBarIcon: icon('flash', 'flash-outline') }} />
      <Tabs.Screen name="english" options={{ title: 'English', tabBarIcon: icon('chatbubbles', 'chatbubbles-outline') }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress', tabBarIcon: icon('stats-chart', 'stats-chart-outline') }} />
      <Tabs.Screen name="library" options={{ title: 'Library', tabBarIcon: icon('library', 'library-outline') }} />
    </Tabs>
  );
}
