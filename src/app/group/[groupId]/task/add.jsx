import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, EmptyState, Heading, Page } from '../../../../components/UI';
import GroupAssigneeSelector from '../../../../components/GroupAssigneeSelector';
import { C } from '../../../../constants/theme';
import TaskForm from '../../../../components/TaskForm';
import { useTasks } from '../../../../context/TaskContext';
import {
  addGroupTask,
  getGroup,
  getGroupErrorMessage,
} from '../../../../services/groupService';

function getRouteParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default function AddGroupTask() {
  const { groupId: rawGroupId } = useLocalSearchParams();
  const groupId = getRouteParam(rawGroupId);
  const { user } = useTasks();
  const [group, setGroup] = useState(null);
  const [selectedUid, setSelectedUid] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getGroup(groupId).then((nextGroup) => {
      if (!active) return;
      if (!nextGroup || nextGroup.ownerUid !== user?.uid) {
        setError('Hanya pembuat proyek yang dapat membuat tugas.');
        return;
      }
      setGroup(nextGroup);
      setSelectedUid(
        nextGroup.memberUids.find((memberUid) => memberUid !== nextGroup.ownerUid)
          || nextGroup.ownerUid
      );
    }).catch((loadError) => {
      if (active) setError(getGroupErrorMessage(loadError));
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [groupId, user?.uid]);

  if (loading) {
    return (
      <Page>
        <Heading title="Tugas proyek" subtitle="Memuat anggota..." />
        <View style={{ paddingVertical: 50, alignItems: 'center' }}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      </Page>
    );
  }

  if (error || !group) {
    return (
      <Page>
        <Heading title="Tugas proyek" />
        <EmptyState
          icon="alert-circle-outline"
          title="Tidak dapat membuat tugas"
          description={error || 'Proyek tidak ditemukan.'}
          action={<Button title="Kembali" icon="arrow-back" outline onPress={() => router.back()} style={{ marginTop: 15 }} />}
        />
      </Page>
    );
  }

  return (
    <Page>
      <Heading title="Tugas proyek" subtitle="Buat tugas dan pilih satu anggota penerima" />
      <Card style={{ padding: 18 }}>
        <GroupAssigneeSelector
          group={group}
          selectedUid={selectedUid}
          onSelect={setSelectedUid}
        />
        <TaskForm
          submitLabel="Simpan tugas proyek"
          showStatus={false}
          showCategory={false}
          onSubmit={async (task) => {
            if (!selectedUid) {
              Alert.alert('Pilih anggota', 'Pilih satu anggota untuk menerima tugas ini.');
              return false;
            }
            await addGroupTask(groupId, user?.uid, selectedUid, task);
            router.back();
            return true;
          }}
        />
      </Card>
    </Page>
  );
}
