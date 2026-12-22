import React, { useEffect } from 'react';
import { router, Tabs, useSegments } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/theme';
import { useFocusGuard } from '../../context/FocusGuardContext';

/**
 * Selama kunci fokus aktif hanya tab Kelompok yang boleh dibuka, karena dari
 * sana pembuat proyek menyetujui tugas yang melepas kunci. Tab lain langsung
 * dialihkan agar tab bar tidak menjadi jalan pintas keluar dari kunci.
 */
const LOCK_ALLOWED_TAB = 'groups';

const icons = {
  home: ['home', 'home-outline'],
  tasks: ['checkbox', 'checkbox-outline'],
  groups: ['people', 'people-outline'],
  calendar: ['calendar', 'calendar-outline'],
  categories: ['grid', 'grid-outline'],
  profile: ['person', 'person-outline'],
};

export default function TabLayout() {
  const { locked } = useFocusGuard();
  const segments = useSegments();
  const activeTab = segments[1];

  useEffect(() => {
    if (!locked || !activeTab || activeTab === LOCK_ALLOWED_TAB) return;
    router.replace(`/(tabs)/${LOCK_ALLOWED_TAB}`);
  }, [locked, activeTab]);

  return (
    <Tabs screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: C.primary,
      tabBarInactiveTintColor: C.muted,
      tabBarStyle: {
        height: 68,
        paddingTop: 7,
        paddingBottom: 7,
        borderTopColor: C.border,
        borderTopWidth: 1,
        backgroundColor: C.white,
        elevation: 10,
      },
      tabBarItemStyle: { paddingVertical: 1 },
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginTop: 1 },
      tabBarIcon: ({ focused, color }) => <Ionicons name={icons[route.name][focused ? 0 : 1]} size={21} color={color} />,
    })}>
      <Tabs.Screen name="home" options={{ title: 'Home' }} />
      <Tabs.Screen name="tasks" options={{ title: 'Tasks' }} />
      <Tabs.Screen name="groups" options={{ title: 'Kelompok' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Calendar' }} />
      <Tabs.Screen name="categories" options={{ title: 'Categories' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
