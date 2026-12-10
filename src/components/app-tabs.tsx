import { Tabs } from 'expo-router/tabs';

import { SakuraTabBar } from '@/components/navigation';

/** Taburile aplicației (Figma → Navbar / Sakura 3): Acasă, Favorite, Cont (scanarea pornește din floarea de pe Acasă). */
export default function AppTabs() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <SakuraTabBar {...props} />}>
      <Tabs.Screen name="home" />
      <Tabs.Screen name="favorites" />
      <Tabs.Screen name="account" />
      {/* Rămas din șablonul Expo, ascuns */}
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}
