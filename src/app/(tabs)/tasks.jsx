import React, { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Chip, EmptyState, Field, Heading, Page } from '../../components/UI';
import TaskCard from '../../components/TaskCard';
import { categories } from '../../constants/theme';
import { useTasks } from '../../context/TaskContext';

const filters = ['All', 'To Do', 'In Progress', 'Completed'];
export default function Tasks() {
  const { tasks, loading, error } = useTasks();
  const params = useLocalSearchParams();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [category, setCategory] = useState(params.category || '');
  const normalizedSearch = search.trim().toLowerCase();
  const resetFilters = () => {
    setFilter('All');
    setCategory('');
    setSearch('');
  };
  const list = useMemo(() => tasks.filter((task) =>
    (filter === 'All' || task.status === filter) &&
    (!category || task.category === category) &&
    task.title.toLowerCase().includes(normalizedSearch)
  ), [tasks, filter, category, normalizedSearch]);

  if (loading) {
    return <Page><Heading title="Daftar Tugas" subtitle="Memuat daftar tugas" /><EmptyState loading title="Memuat data tugas..." description="Mohon tunggu sebentar." /></Page>;
  }

  if (error) {
    return <Page><Heading title="Daftar Tugas" subtitle="Daftar tugas tidak dapat dimuat" /><EmptyState icon="alert-circle-outline" title="Gagal memuat data" description={error} /></Page>;
  }

  return (
    <Page>
      <Heading
        title="Daftar Tugas"
        subtitle={`${list.length} tugas untuk kamu`}
        right={<Button title="Tambah" icon="add" accessibilityLabel="Tambah tugas" onPress={() => router.push('/task/add')} style={{ minHeight: 48, paddingHorizontal: 10 }} />}
      />
      <View accessibilityRole="search" accessibilityLabel="Pencarian tugas">
        <Field
          label="Cari tugas"
          value={search}
          onChangeText={setSearch}
          placeholder="Cari berdasarkan judul..."
          accessibilityLabel="Cari tugas, filter daftar berdasarkan judul"
          returnKeyType="search"
          right={search ? (
            <Button
              title="Hapus pencarian"
              accessibilityLabel="Hapus pencarian"
              icon="close-circle"
              iconOnly
              onPress={() => setSearch('')}
              style={{ minHeight: 48, minWidth: 48, paddingHorizontal: 0 }}
            />
          ) : null}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: 14 }} contentContainerStyle={{ gap: 8, paddingRight: 4 }}>
        {filters.map((value) => <Chip key={value} label={value === 'All' ? 'Semua status' : value} active={filter === value} onPress={() => setFilter(value)} />)}
      </ScrollView>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 19 }}>
        <Chip label="Semua kategori" active={!category} onPress={() => setCategory('')} />
        {categories.map((value) => <Chip key={value} label={value} active={category === value} onPress={() => setCategory(category === value ? '' : value)} />)}
        <Chip label="Reset Filter" active={false} onPress={resetFilters} />
      </View>
      {list.map((task) => <TaskCard key={task.id} task={task} onPress={() => router.push(`/task/${task.id}`)} />)}
      {list.length === 0 ? (
        <EmptyState
          icon={tasks.length ? 'search-outline' : 'clipboard-outline'}
          title={tasks.length ? 'Tugas tidak ditemukan' : 'Belum ada tugas'}
          description={tasks.length ? 'Coba ubah kata kunci atau filter yang dipilih.' : 'Catat tugas pertamamu agar semua rencana tersusun rapi.'}
          action={!tasks.length ? <Button title="Tambah tugas" textButton icon="add-circle" onPress={() => router.push('/task/add')} style={{ marginTop: 16 }} /> : null}
        />
      ) : null}
    </Page>
  );
}
