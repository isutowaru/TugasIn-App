import React from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, EmptyState, Heading, Page, useAppAlert } from '../../../components/UI';
import TaskForm from '../../../components/TaskForm';
import { useTasks } from '../../../context/TaskContext';

export default function EditTask() {
  const { id } = useLocalSearchParams();
  const { tasks, updateTask, loading, error } = useTasks();
  const showAlert = useAppAlert();
  const task = tasks.find((item) => item.id === id);
  if (loading) return <Page><Heading title="Memuat tugas" /><EmptyState loading title="Memuat data tugas..." description="Mohon tunggu sebentar." /></Page>;
  if (error) return <Page><Heading title="Tugas tidak dapat dimuat" /><EmptyState icon="alert-circle-outline" title="Gagal memuat data" description={error} /></Page>;
  if (!task) return <Page><Heading title="Tugas tidak ditemukan" /><Button title="Kembali" icon="arrow-back" onPress={() => router.back()} /></Page>;
  return (
    <Page>
      <Heading title="Edit Tugas" subtitle="Perbarui detail tugas" />
      <Card style={{ padding: 18 }}>
        <TaskForm
          initial={task}
          submitLabel="Simpan perubahan"
          onSubmit={async (changes) => {
            const updatedTask = await updateTask(task.id, changes);
            if (!updatedTask) {
              showAlert('Gagal menyimpan perubahan', 'Perubahan belum disimpan. Periksa kembali lalu coba lagi.');
              return false;
            }

            router.replace(`/task/${task.id}`);
            return true;
          }}
        />
      </Card>
    </Page>
  );
}
