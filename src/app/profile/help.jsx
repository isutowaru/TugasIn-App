import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, Heading, Page } from '../../components/UI';
import { C } from '../../constants/theme';

const helpItems = [
  {
    icon: 'checkbox-outline',
    title: 'Mengelola tugas',
    description: 'Ketuk badge status pada kartu tugas untuk berpindah dari To Do ke In Progress, lalu Completed. Ketuk bagian lain kartu untuk melihat detail dan mengedit tugas.',
  },
  {
    icon: 'grid-outline',
    title: 'Kategori dan kalender',
    description: 'Kategori pribadi dapat ditambahkan dari tab Kategori atau formulir tugas. Kategori hanya dapat dihapus jika tidak sedang digunakan. Tanggal deadline dapat dipilih melalui kalender.',
  },
  {
    icon: 'people-outline',
    title: 'Tugas kelompok',
    description: 'Pembuat proyek menetapkan tugas kepada anggota. Anggota mengajukan hasil untuk ditinjau, lalu pembuat menyetujui atau mengembalikannya.',
  },
  {
    icon: 'cloud-outline',
    title: 'Data akun',
    description: 'Tugas pribadi dan kategori disimpan di Firestore per akun. Tugas kelompok hanya tersedia bagi anggota proyek sesuai akses yang diberikan.',
  },
];

export default function Help() {
  return (
    <Page>
      <Heading
        title="Pusat bantuan"
        subtitle="Panduan singkat menggunakan TugasIn"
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
      {helpItems.map((item) => (
        <Card key={item.title} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
          <View style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={item.icon} size={19} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontSize: 14, fontWeight: '800' }}>
              {item.title}
            </Text>
            <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 6 }}>
              {item.description}
            </Text>
          </View>
        </Card>
      ))}
      <Button
        title="Lihat daftar tugas"
        icon="list-outline"
        outline
        onPress={() => router.push('/(tabs)/tasks')}
      />
    </Page>
  );
}
