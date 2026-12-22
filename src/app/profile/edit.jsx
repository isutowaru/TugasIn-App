import React, { useRef, useState } from 'react';
import { Alert, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Field, Heading, Page } from '../../components/UI';
import { C } from '../../constants/theme';
import { useTasks } from '../../context/TaskContext';
import { getAuthErrorMessage } from '../../services/auth';

export default function EditProfile() {
  const { user, updateName } = useTasks();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  const submit = async () => {
    if (savingRef.current) return;
    const updatedName = name.trim();
    if (!updatedName) {
      Alert.alert('Nama diperlukan', 'Masukkan nama profil terlebih dahulu.');
      return;
    }
    if (updatedName.length > 60) {
      Alert.alert('Nama terlalu panjang', 'Nama profil maksimal 60 karakter.');
      return;
    }
    if (updatedName === user?.name) {
      router.back();
      return;
    }

    savingRef.current = true;
    setSaving(true);
    try {
      await updateName(updatedName);
      Alert.alert('Profil diperbarui', 'Nama profil berhasil disimpan.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('Gagal memperbarui profil', getAuthErrorMessage(error));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <Page>
      <Heading
        title="Edit profil"
        subtitle="Perbarui nama yang ditampilkan di aplikasi"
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
      <Card style={{ padding: 18 }}>
        <Field
          label="Nama lengkap"
          value={name}
          onChangeText={setName}
          placeholder="Nama kamu"
          autoCapitalize="words"
          maxLength={60}
          returnKeyType="done"
          onSubmitEditing={submit}
        />
        <Field
          label="Email"
          value={user?.email || ''}
          editable={false}
          selectTextOnFocus
        />
        <Button
          title={saving ? 'Menyimpan...' : 'Simpan profil'}
          icon="checkmark"
          onPress={saving ? undefined : submit}
        />
      </Card>
    </Page>
  );
}
