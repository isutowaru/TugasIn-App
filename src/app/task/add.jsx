import React from 'react';
import { router } from 'expo-router';
import { Card, Heading, Page, useAppAlert } from '../../components/UI';
import TaskForm from '../../components/TaskForm';
import { useTasks } from '../../context/TaskContext';

export default function AddTask() {
  const { addTask } = useTasks();
  const showAlert = useAppAlert();
  return (
    <Page>
      <Heading title="Tambah Tugas" subtitle="Catat hal penting yang perlu diselesaikan" />
      <Card style={{ padding: 18 }}>
        <TaskForm
          submitLabel="Simpan tugas"
          onSubmit={async (task) => {
            const savedTask = await addTask(task);
            if (!savedTask) {
              showAlert('Gagal menyimpan tugas', 'Tugas belum disimpan. Periksa kembali lalu coba lagi.');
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
