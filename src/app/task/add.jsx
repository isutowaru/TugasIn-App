import React from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { Card, Heading, Page } from '../../components/UI';
import TaskForm from '../../components/TaskForm';
import { useTasks } from '../../context/TaskContext';

export default function AddTask() {
  const { addTask, addCategory, categories } = useTasks();
  return (
    <Page>
      <Heading title="Tambah Tugas" subtitle="Catat hal penting yang perlu diselesaikan" />
      <Card style={{ padding: 18 }}>
        <TaskForm
          categories={categories}
          onAddCategory={addCategory}
          submitLabel="Simpan tugas"
          onSubmit={async (task) => {
            const savedTask = await addTask(task);
            if (!savedTask) {
              Alert.alert('Gagal menyimpan tugas', 'Tugas belum disimpan. Silakan coba lagi.');
              return false;
            }

            router.back();
            return true;
          }}
        />
      </Card>
    </Page>
  );
}
