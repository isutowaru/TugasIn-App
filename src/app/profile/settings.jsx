import React, { useState } from 'react';
import { Alert, Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Heading, Page } from '../../components/UI';
import { C } from '../../constants/theme';
import { useTasks } from '../../context/TaskContext';
import { getAuthErrorMessage, sendPasswordReset } from '../../services/auth';

export default function Settings() {
  const { user } = useTasks();
  const [sendingReset, setSendingReset] = useState(false);

  const requestPasswordReset = async () => {
    if (sendingReset || !user?.email) return;

    setSendingReset(true);
    try {
      await sendPasswordReset(user.email);
      Alert.alert(
        'Periksa email',
        'Jika akun mendukung password email, instruksi untuk mengatur ulang password akan dikirim.'
      );
    } catch (error) {
      Alert.alert('Tidak dapat mengirim instruksi', getAuthErrorMessage(error));
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <Page>
      <Heading
        title="Pengaturan"
        subtitle="Kelola keamanan akun dan kategori tugas"
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={() => router.back()}
            style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="arrow-back" size={19} color={C.text} />
          </Pressable>
        }
      />
      <Card>
        <Text style={{ color: C.text, fontSize: 16, fontWeight: '800' }}>
          Keamanan akun
        </Text>
        <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 7, marginBottom: 15 }}>
          Email akun: {user?.email || 'Tidak tersedia'}
        </Text>
        <Button
          title={sendingReset ? 'Mengirim...' : 'Kirim link reset password'}
          icon="mail-outline"
          outline
          onPress={sendingReset ? undefined : requestPasswordReset}
        />
      </Card>
      <Card>
        <Text style={{ color: C.text, fontSize: 16, fontWeight: '800' }}>
          Kategori pribadi
        </Text>
        <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 7, marginBottom: 15 }}>
          Tambahkan kategori khusus atau kelola kategori yang sudah dibuat.
        </Text>
        <Button
          title="Kelola kategori"
          icon="grid-outline"
          onPress={() => router.push('/(tabs)/categories')}
        />
      </Card>
      <View style={{ marginTop: 4 }}>
        <Button
          title="Buka pusat bantuan"
          icon="help-circle-outline"
          outline
          onPress={() => router.push('/profile/help')}
        />
      </View>
    </Page>
  );
}
