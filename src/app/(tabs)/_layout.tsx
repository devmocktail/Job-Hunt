import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { ActivityIndicator, View } from 'react-native';

import { FloatingTabBar } from '@/components/FloatingTabBar';
import { followUpDue } from '@/lib/jobs';
import { useStore } from '@/lib/store';
import { colors } from '@/theme';

export default function TabsLayout() {
  const { state } = useStore();

  if (!state.hydrated) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.violet} />
      </View>
    );
  }
  if (!state.onboarded) return <Redirect href="/onboarding" />;

  const dueCount = Object.values(state.apps).filter((a) => followUpDue(a)?.overdue).length;

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} badges={{ tracker: dueCount }} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today' }} />
      <Tabs.Screen name="tracker" options={{ title: 'Applications' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
