import React, { useCallback, useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';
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
  // `useSegments()` mengembalikan array baru pada setiap render. Menjadikannya
  // string membuat effect hanya berjalan ketika rute benar-benar berubah,
  // sehingga `router.replace` tidak dipanggil berulang-ulang.
  const segmentKey = segments.join('/');
  // Mencegah penumpukan `replace` saat navigasi sebelumnya belum selesai.
  const redirectingRef = useRef(false);

  const parseRoute = useCallback(() => {
    const parts = segmentKey.split('/').filter(Boolean);
    return { segment: parts[0] ?? '', tab: parts[1] ?? '' };
  }, [segmentKey]);

  const isAllowedRoute = useCallback(() => {
    const { segment, tab } = parseRoute();
    return ALLOWED_ROUTE_GROUPS.has(segment)
      || (segment === '(tabs)' && tab === ALLOWED_TAB);
  }, [parseRoute]);

  useEffect(() => {
    if (!ready || !locked) {
      redirectingRef.current = false;
      return;
    }

    if (isAllowedRoute()) {
      redirectingRef.current = false;
      return;
    }

    if (redirectingRef.current) return;
    redirectingRef.current = true;
    router.replace('/focus-locked');
  }, [locked, ready, isAllowedRoute]);

  // Menahan tombol back perangkat selama kunci aktif. Layar kunci dan rute
  // terlarang tidak boleh di-pop, jadi pengguna tidak bisa keluar dari kunci
  // ke halaman lain. Rute yang diizinkan (persetujuan proyek) tetap bisa
  // dinavigasi seperti biasa.
  useEffect(() => {
    if (!ready || !locked) return undefined;

    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const { segment } = parseRoute();
      if (segment === 'focus-locked' || !isAllowedRoute()) return true;
      return false;
    });

    return () => subscription.remove();
  }, [locked, ready, parseRoute, isAllowedRoute]);

  return null;
}

function RootStack() {
  const { user, authLoading } = useTasks();
  const { locked, ready: focusReady } = useFocusGuard();

  // Kunci baru dianggap final setelah evaluasi selesai, supaya router tidak
  // menutup lalu membuka kembali rute saat data masih dimuat (sumber kedipan).
  const lockActive = Boolean(user) && focusReady && locked;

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
        {/* Rute yang tetap tersedia saat terkunci: layar kunci itu sendiri,
            penjelasan fokus, dan alur proyek kelompok sebagai satu-satunya
            jalur persetujuan yang melepas kunci. */}
        <Stack.Screen name="focus-locked" options={{ gestureEnabled: false }} />
        <Stack.Screen name="focus" />
        <Stack.Screen name="group" />
        <Stack.Screen name="(tabs)" />

        {/* Rute harian ditutup dari router selama kunci aktif. Ini bukan sekadar
            redirect: rute benar-benar tidak terdaftar, sehingga tombol back,
            deep link, maupun `router.push` tidak dapat menyelinap ke dalamnya. */}
        <Stack.Protected guard={!lockActive}>
          <Stack.Screen name="task/add" />
          <Stack.Screen name="task/[id]" />
          <Stack.Screen name="task/edit/[id]" />
          <Stack.Screen name="profile/edit" />
          <Stack.Screen name="profile/settings" />
          <Stack.Screen name="profile/help" />
        </Stack.Protected>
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
