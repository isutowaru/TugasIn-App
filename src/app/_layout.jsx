import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { TaskProvider, useTasks } from '../context/TaskContext';
import { FocusGuardProvider } from '../context/FocusGuardContext';
import { C } from '../constants/theme';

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
        <RootStack />
      </FocusGuardProvider>
    </TaskProvider>
  );
}
