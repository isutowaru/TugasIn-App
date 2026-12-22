import React from 'react';
import { Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Heading, Page } from '../../../components/UI';
import TaskForm from '../../../components/TaskForm';
import { useTasks } from '../../../context/TaskContext';

export default function EditTask() {
  const { id } = useLocalSearchParams();
  const { tasks, updateTask, addCategory, categories } = useTasks();
  const task = tasks.find((item) => item.id === id);
  if (!task) return <Page><Heading title="Tugas tidak ditemukan" /><Button title="Kembali" icon="arrow-back" onPress={() => router.back()} /></Page>;
  return (
    <Page>
      <Heading title="Edit Tugas" subtitle="Perbarui detail tugas" />
      <Card style={{ padding: 18 }}>
        <TaskForm
          initial={task}
          categories={categories}
          onAddCategory={addCategory}
          submitLabel="Simpan perubahan"
          onSubmit={async (changes) => {
            const updatedTask = await updateTask(task.id, changes);
            if (!updatedTask) {
              Alert.alert('Gagal menyimpan perubahan', 'Perubahan belum disimpan. Silakan coba lagi.');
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
