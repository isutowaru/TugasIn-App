import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useTasks } from '../context/TaskContext';
import { useFocusGuard } from '../context/FocusGuardContext';
import { C } from '../constants/theme';

export default function Index() {
  const { user, authLoading } = useTasks();
  const { locked, ready: focusReady } = useFocusGuard();

  // Tunggu evaluasi kunci selesai sebelum memilih rute awal. Tanpa penantian
  // ini, aplikasi sempat menampilkan beranda lalu terlempar ke layar kunci
  // (berkedip) setiap kali dibuka dalam keadaan terkunci.
  if (authLoading || (user && !focusReady)) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
        <ActivityIndicator color={C.primary} />
      </View>
    );
  }

  if (!user) return <Redirect href="/(auth)/login" />;
  return <Redirect href={locked ? '/focus-locked' : '/(tabs)/home'} />;
}
