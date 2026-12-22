import React, { useState } from 'react';
import { Alert, Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, EmptyState, Heading, Page } from '../../components/UI';
import CategoryModal from '../../components/CategoryModal';
import { categories as builtInCategories, C } from '../../constants/theme';
import { useTasks } from '../../context/TaskContext';
import { getTaskErrorMessage } from '../../services/taskFirestore';

const info = [
  { icon: 'book-outline', tint: C.primary },
  { icon: 'heart-outline', tint: C.danger },
  { icon: 'people-outline', tint: C.purple },
  { icon: 'briefcase-outline', tint: C.success },
];
export default function Categories() {
  const {
    tasks,
    categories,
    addCategory,
    removeCategory,
    categoryError,
  } = useTasks();
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);

  const confirmDelete = (name) => {
    Alert.alert(
      'Hapus kategori?',
      `Kategori "${name}" akan dihapus. Kategori yang masih dipakai oleh tugas tidak dapat dihapus.`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeCategory(name);
            } catch (error) {
              Alert.alert('Kategori belum dihapus', getTaskErrorMessage(error));
            }
          },
        },
      ]
    );
  };

  return (
    <Page>
      <Heading
        title="Kategori"
        subtitle="Kelompokkan tugas berdasarkan aktivitas"
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tambah kategori"
            onPress={() => setCategoryModalVisible(true)}
            style={{ backgroundColor: C.primary, width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="add" size={25} color={C.white} />
          </Pressable>
        }
      />
      {categoryError ? (
        <Text style={{ color: C.danger, fontSize: 13, marginBottom: 14 }}>
          Kategori akun tidak dapat dimuat: {categoryError}
        </Text>
      ) : null}
      {categories.map((name, index) => {
        const categoryTasks = tasks.filter((task) => task.category === name);
        const count = categoryTasks.length;
        const done = categoryTasks.filter((task) => task.status === 'Completed').length;
        const categoryInfo = info[index % info.length];
        const custom = !builtInCategories.includes(name);
        return (
          <Card key={name} style={{ flexDirection: 'row', alignItems: 'center', padding: 16 }}>
            <Pressable
              onPress={() => router.push({ pathname: '/(tabs)/tasks', params: { category: name } })}
              style={({ pressed }) => [
                { flex: 1, flexDirection: 'row', alignItems: 'center' },
                pressed && { opacity: .78 },
              ]}
            >
              <View style={{ width: 50, height: 50, borderRadius: 17, backgroundColor: `${categoryInfo.tint}18`, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={categoryInfo.icon} size={23} color={categoryInfo.tint} />
              </View>
              <View style={{ flex: 1, marginLeft: 14 }}>
                <Text style={{ color: C.text, fontSize: 15, fontWeight: '800' }}>{name}</Text>
                <Text style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>{count} tugas · {done} selesai</Text>
                <View style={{ height: 4, borderRadius: 4, backgroundColor: C.surface, marginTop: 9, overflow: 'hidden' }}>
                  <View style={{ height: '100%', width: `${count ? done / count * 100 : 0}%`, backgroundColor: categoryInfo.tint, borderRadius: 4 }} />
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={C.muted} style={{ marginLeft: 11 }} />
            </Pressable>
            {custom ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Hapus kategori ${name}`}
                hitSlop={8}
                onPress={() => confirmDelete(name)}
                style={({ pressed }) => ({
                  width: 38,
                  height: 38,
                  marginLeft: 8,
                  borderRadius: 13,
                  backgroundColor: pressed ? '#FFF1F2' : C.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                })}
              >
                <Ionicons name="trash-outline" size={18} color={C.danger} />
              </Pressable>
            ) : null}
          </Card>
        );
      })}
      {tasks.length === 0 ? <EmptyState icon="folder-open-outline" title="Kategori siap digunakan" description="Tugas yang kamu buat akan otomatis dikelompokkan di sini." /> : null}
      <CategoryModal
        visible={categoryModalVisible}
        onClose={() => setCategoryModalVisible(false)}
        onSubmit={addCategory}
      />
    </Page>
  );
}
