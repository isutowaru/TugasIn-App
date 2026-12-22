import React, { useEffect } from 'react';
import { router, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { TaskProvider, useTasks } from '../context/TaskContext';
import { FocusGuardProvider, useFocusGuard } from '../context/FocusGuardContext';
import { C } from '../constants/theme';

/**
 * Rute yang tetap boleh dibuka saat kunci fokus aktif.
 *
 * - `focus-locked` adalah layar kuncinya sendiri.
 * - `focus` berisi penjelasan kunci dan sesi fokus manual.
 * - `group` diperlukan agar pembuat proyek tetap dapat meninjau dan menyetujui
 *   tugas anggota, satu-satunya jalur pelepasan kunci.
 * - Tab `groups` memberi pembuat proyek jalan masuk ke proyeknya.
 */
const ALLOWED_ROUTE_GROUPS = new Set(['focus-locked', 'focus', 'group']);
const ALLOWED_TAB = 'groups';

function FocusLockGate() {
  const { locked, ready } = useFocusGuard();
  const segments = useSegments();

  useEffect(() => {
    if (!ready || !locked) return;

    const [segment, tab] = segments;
    const allowed = ALLOWED_ROUTE_GROUPS.has(segment)
      || (segment === '(tabs)' && tab === ALLOWED_TAB);
    if (allowed) return;

    router.replace('/focus-locked');
  }, [locked, ready, segments]);

  return null;
}

function RootStack() {
  const { user, authLoading } = useTasks();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: C.bg },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Protected guard={!authLoading && !user}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={!authLoading && !!user}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="group" />
        <Stack.Screen name="task/add" />
        <Stack.Screen name="task/[id]" />
        <Stack.Screen name="task/edit/[id]" />
        <Stack.Screen name="profile/edit" />
        <Stack.Screen name="profile/settings" />
        <Stack.Screen name="profile/help" />
        <Stack.Screen name="focus" />
        <Stack.Screen name="focus-locked" options={{ gestureEnabled: false }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <TaskProvider>
      <FocusGuardProvider>
        <StatusBar style="dark" />
        <FocusLockGate />
        <RootStack />
      </FocusGuardProvider>
    </TaskProvider>
  );
}
