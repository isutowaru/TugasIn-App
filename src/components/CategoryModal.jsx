import React, { useRef, useState } from 'react';
import { Alert, Modal, Pressable, Text, TextInput, View } from 'react-native';
import { Button } from './UI';
import { C } from '../constants/theme';
import { getTaskErrorMessage } from '../services/taskFirestore';

export default function CategoryModal({ visible, onClose, onSubmit, onAdded }) {
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const close = () => {
    if (submittingRef.current) return;
    setName('');
    onClose();
  };

  const submit = async () => {
    const categoryName = name.trim();
    if (!categoryName) {
      Alert.alert('Nama kategori diperlukan', 'Masukkan nama kategori terlebih dahulu.');
      return;
    }
    if (submittingRef.current) return;

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const savedName = await onSubmit(categoryName);
      onAdded?.(savedName);
      setName('');
      onClose();
    } catch (error) {
      Alert.alert('Gagal menambahkan kategori', getTaskErrorMessage(error));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={close}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(32,36,58,0.38)', justifyContent: 'center', padding: 18 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tutup tambah kategori"
          onPress={close}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        />
        <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', borderRadius: 20, backgroundColor: C.white, padding: 18 }}>
          <Text style={{ color: C.text, fontSize: 18, fontWeight: '800', marginBottom: 16 }}>
            Tambah kategori
          </Text>
          <Text style={{ color: C.text, fontSize: 13, fontWeight: '700', marginBottom: 8 }}>
            Nama kategori
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Contoh: Belajar bahasa"
            placeholderTextColor={C.muted}
            maxLength={40}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={submit}
            style={{ minHeight: 52, borderWidth: 1, borderColor: C.border, borderRadius: 14, paddingHorizontal: 14, color: C.text, fontSize: 14 }}
          />
          <Text style={{ color: C.muted, fontSize: 12, marginTop: 7 }}>
            Maksimal 40 karakter. Kategori ini hanya tersedia di akunmu.
          </Text>
          <View style={{ flexDirection: 'row', gap: 9, marginTop: 18 }}>
            <Button title="Batal" outline onPress={submitting ? undefined : close} style={{ flex: 1 }} />
            <Button
              title={submitting ? 'Menyimpan...' : 'Simpan'}
              onPress={submitting ? undefined : submit}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
