import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Field, Page, useAppAlert } from '../../components/UI';
import { C } from '../../constants/theme';
import { useTasks } from '../../context/TaskContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { setUser } = useTasks();
  const showAlert = useAppAlert();
  const login = () => {
    if (!email.includes('@') || password.length < 4) return showAlert('Periksa kembali', 'Masukkan email valid dan password minimal 4 karakter.');
    setUser({ name: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()), email });
    router.replace('/(tabs)/home');
  };
  return (
    <Page contentStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24 }}>
      <View style={{ alignItems: 'center', marginBottom: 32 }}>
        <View style={{ width: 70, height: 70, borderRadius: 24, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
          <Ionicons name="checkmark-done" size={37} color={C.white} />
        </View>
        <Text style={{ fontSize: 29, fontWeight: '900', color: C.text }}>Tugas<Text style={{ color: C.primary }}>In</Text></Text>
        <Text style={{ color: C.muted, fontSize: 13, marginTop: 6 }}>Atur tugas, selesaikan semua.</Text>
      </View>
      <Card style={{ padding: 20, marginBottom: 0 }}>
        <Text accessibilityRole="header" style={{ color: C.text, fontSize: 22, fontWeight: '900', marginBottom: 5 }}>Selamat datang</Text>
        <Text style={{ color: C.muted, fontSize: 13, marginBottom: 21 }}>Masuk untuk melanjutkan produktivitasmu.</Text>
        <Field label="Email" value={email} onChangeText={setEmail} placeholder="nama@email.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} />
        <Field label="Password" value={password} onChangeText={setPassword} placeholder="Masukkan password" secureTextEntry />
        <Button
          title="Lupa password?"
          textButton
          onPress={() => router.push('/(auth)/forgot-password')}
          style={{ alignSelf: 'flex-end', marginTop: -4, marginBottom: 18 }}
        />
        <Button title="Masuk" icon="log-in-outline" onPress={login} />
      </Card>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 22 }}>
        <Text style={{ color: C.muted }}>Belum punya akun? </Text>
        <Button title="Daftar" textButton onPress={() => router.push('/(auth)/register')} />
      </View>
    </Page>
  );
}
