import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, EmptyState, Field, Heading, Page } from '../../../../components/UI';
import GroupAssigneeSelector from '../../../../components/GroupAssigneeSelector';
import TaskForm from '../../../../components/TaskForm';
import { StatusBadge } from '../../../../components/TaskCard';
import { C } from '../../../../constants/theme';
import { useTasks } from '../../../../context/TaskContext';
import {
  deleteGroupTask,
  getGroup,
  getGroupErrorMessage,
  getGroupTask,
  reviewGroupTask,
  setAssignedGroupTaskStatus,
  submitGroupTaskForReview,
  updateGroupTask,
} from '../../../../services/groupService';

function getRouteParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

function TaskSummary({ task, assigneeEmail }) {
  return (
    <Card>
      <Text style={{ color: C.text, fontSize: 18, fontWeight: '800' }}>
        {task.title}
      </Text>
      {task.description ? (
        <Text style={{ color: C.muted, fontSize: 14, lineHeight: 21, marginTop: 9 }}>
          {task.description}
        </Text>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 15 }}>
        <StatusBadge value={task.status} />
        <StatusBadge value={task.priority} priority />
      </View>
      <Text style={{ color: C.muted, fontSize: 13, marginTop: 14 }}>
        Penerima: {assigneeEmail || 'Belum ditugaskan'}
      </Text>
      <Text style={{ color: C.muted, fontSize: 13, marginTop: 7 }}>
        {task.category ? `Deadline: ${task.deadline} · ${task.category}` : `Deadline: ${task.deadline}`}
      </Text>
      {task.completionNote ? (
        <Text style={{ color: C.text, fontSize: 13, lineHeight: 19, marginTop: 12 }}>
          Pesan pengajuan: {task.completionNote}
        </Text>
      ) : null}
    </Card>
  );
}

export default function EditGroupTask() {
  const params = useLocalSearchParams();
  const groupId = getRouteParam(params.groupId);
  const taskId = getRouteParam(params.taskId);
  const { user } = useTasks();
  const [group, setGroup] = useState(null);
  const [task, setTask] = useState(null);
  const [selectedUid, setSelectedUid] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [completionNote, setCompletionNote] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getGroup(groupId), getGroupTask(groupId, taskId)]).then(([nextGroup, nextTask]) => {
      if (!active) return;
      if (!nextGroup || !nextTask) {
        setError('Proyek atau tugas tidak ditemukan.');
        return;
      }
      setGroup(nextGroup);
      setTask(nextTask);
      setSelectedUid(nextTask.assigneeUid || '');
      setCompletionNote(nextTask.completionNote || '');
    }).catch((loadError) => {
      if (active) setError(getGroupErrorMessage(loadError));
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [groupId, taskId]);

  const updateAssignedStatus = async (status) => {
    if (statusUpdating || !task) return;
    setStatusUpdating(true);
    try {
      await setAssignedGroupTaskStatus(groupId, taskId, user?.uid, status);
      setTask((current) => ({ ...current, status }));
    } catch (statusError) {
      Alert.alert('Status belum diperbarui', getGroupErrorMessage(statusError));
    } finally {
      setStatusUpdating(false);
    }
  };

  const submitForReview = async () => {
    if (statusUpdating || !task) return;
    setStatusUpdating(true);
    try {
      await submitGroupTaskForReview(groupId, taskId, user?.uid, completionNote);
      setTask((current) => ({
        ...current,
        status: 'Pending Review',
        completionNote: completionNote.trim(),
      }));
    } catch (statusError) {
      Alert.alert('Pengajuan belum terkirim', getGroupErrorMessage(statusError));
    } finally {
      setStatusUpdating(false);
    }
  };

  const decideReview = async (decision) => {
    if (reviewing || !task) return;
    setReviewing(true);
    try {
      await reviewGroupTask(groupId, taskId, user?.uid, decision);
      setTask((current) => ({
        ...current,
        status: decision === 'approved' ? 'Completed' : 'In Progress',
      }));
    } catch (reviewError) {
      Alert.alert('Pemeriksaan gagal', getGroupErrorMessage(reviewError));
    } finally {
      setReviewing(false);
    }
  };

  const removeTask = () => Alert.alert(
    'Hapus tugas proyek?',
    'Tugas ini akan dihapus untuk seluruh anggota.',
    [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            const deleted = await deleteGroupTask(groupId, taskId);
            if (!deleted) {
              Alert.alert('Tugas tidak ditemukan', 'Tugas ini mungkin sudah dihapus.');
              return;
            }
            router.back();
          } catch (deleteError) {
            Alert.alert('Gagal menghapus tugas', getGroupErrorMessage(deleteError));
          }
        },
      },
    ]
  );

  if (loading) {
    return (
      <Page>
        <Heading title="Memuat tugas proyek" />
        <View style={{ paddingVertical: 50, alignItems: 'center' }}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      </Page>
    );
  }

  if (error || !group || !task) {
    return (
      <Page>
        <Heading title="Tugas proyek" />
        <EmptyState
          icon="alert-circle-outline"
          title="Tugas tidak dapat dibuka"
          description={error || 'Tugas tidak ditemukan.'}
          action={<Button title="Kembali" icon="arrow-back" outline onPress={() => router.back()} style={{ marginTop: 15 }} />}
        />
      </Page>
    );
  }

  const isOwner = group.ownerUid === user?.uid;
  const isAssignee = task.assigneeUid === user?.uid;
  const assigneeIndex = group.memberUids.indexOf(task.assigneeUid);
  const assigneeEmail = assigneeIndex >= 0 ? group.memberEmails[assigneeIndex] : null;

  return (
    <Page>
      <Heading
        title={isOwner ? 'Kelola tugas proyek' : 'Tugas proyek'}
        subtitle={isOwner
          ? 'Atur penerima, periksa hasil, dan kelola tugas'
          : 'Tugas ini terlihat oleh seluruh anggota proyek'}
      />

      {isOwner ? (
        <>
          <Card>
            <Text style={{ color: C.text, fontSize: 15, fontWeight: '800', marginBottom: 4 }}>
              Status saat ini
            </Text>
            <View style={{ marginTop: 8 }}>
              <StatusBadge value={task.status} />
            </View>
            {task.status === 'Pending Review' ? (
              <>
                <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19, marginTop: 12 }}>
                  Anggota telah mengirim tugas untuk diperiksa.
                </Text>
                {task.completionNote ? (
                  <Text style={{ color: C.text, fontSize: 14, lineHeight: 21, marginTop: 10 }}>
                    {task.completionNote}
                  </Text>
                ) : null}
                <View style={{ gap: 9, marginTop: 14 }}>
                  <Button
                    title={reviewing ? 'Menyetujui...' : 'Setujui dan tandai selesai'}
                    icon="checkmark-circle-outline"
                    onPress={reviewing ? undefined : () => decideReview('approved')}
                  />
                  <Button
                    title={reviewing ? 'Memproses...' : 'Kembalikan ke Dalam Proses'}
                    outline
                    onPress={reviewing ? undefined : () => decideReview('returned')}
                  />
                </View>
              </>
            ) : null}
          </Card>

          {task.assigneeUid === user?.uid && task.status === 'To Do' ? (
            <Button
              title={statusUpdating ? 'Memulai...' : 'Mulai tugas'}
              icon="play-outline"
              onPress={statusUpdating ? undefined : () => updateAssignedStatus('In Progress')}
              style={{ marginBottom: 12 }}
            />
          ) : task.assigneeUid === user?.uid && task.status === 'In Progress' ? (
            <Card>
              <Text style={{ color: C.text, fontSize: 14, fontWeight: '800', marginBottom: 10 }}>
                Catatan untuk pembuat
              </Text>
              <Field
                label="Apa yang sudah dikerjakan?"
                value={completionNote}
                onChangeText={setCompletionNote}
                placeholder="Tulis ringkasan pekerjaan atau hasilnya (opsional)"
                multiline
                maxLength={2000}
              />
              <Button
                title={statusUpdating ? 'Mengirim...' : 'Ajukan untuk diperiksa'}
                icon="paper-plane-outline"
                onPress={statusUpdating ? undefined : submitForReview}
              />
            </Card>
          ) : null}

          <Card style={{ padding: 18 }}>
            <GroupAssigneeSelector
              group={group}
              selectedUid={selectedUid}
              onSelect={setSelectedUid}
            />
            <TaskForm
              initial={task}
              submitLabel="Simpan perubahan"
              showStatus={false}
              showCategory={false}
              onSubmit={async (changes) => {
                if (!selectedUid) {
                  Alert.alert('Pilih anggota', 'Pilih satu anggota untuk menerima tugas ini.');
                  return false;
                }
                const updatedTask = await updateGroupTask(groupId, taskId, {
                  ...changes,
                  assigneeUid: selectedUid,
                });
                if (!updatedTask) {
                  Alert.alert('Tugas tidak ditemukan', 'Tugas ini mungkin sudah dihapus.');
                  return false;
                }
                router.back();
                return true;
              }}
            />
          </Card>
          <Button
            title="Hapus tugas proyek"
            icon="trash-outline"
            danger
            outline
            onPress={removeTask}
          />
        </>
      ) : (
        <>
          <TaskSummary task={task} assigneeEmail={assigneeEmail} />
          {isAssignee && task.status === 'To Do' ? (
            <Button
              title={statusUpdating ? 'Memulai...' : 'Mulai tugas'}
              icon="play-outline"
              onPress={statusUpdating ? undefined : () => updateAssignedStatus('In Progress')}
            />
          ) : isAssignee && task.status === 'In Progress' ? (
            <Card>
              <Text style={{ color: C.text, fontSize: 14, fontWeight: '800', marginBottom: 10 }}>
                Catatan untuk pembuat
              </Text>
              <Field
                label="Apa yang sudah dikerjakan?"
                value={completionNote}
                onChangeText={setCompletionNote}
                placeholder="Tulis ringkasan pekerjaan atau hasilnya (opsional)"
                multiline
                maxLength={2000}
              />
              <Button
                title={statusUpdating ? 'Mengirim...' : 'Ajukan untuk diperiksa'}
                icon="paper-plane-outline"
                onPress={statusUpdating ? undefined : submitForReview}
              />
            </Card>
          ) : isAssignee && task.status === 'Pending Review' ? (
            <Text style={{ color: C.purple, fontSize: 13, textAlign: 'center', marginTop: 4 }}>
              Tugas menunggu pemeriksaan pembuat proyek.
            </Text>
          ) : task.status === 'Completed' ? (
            <Text style={{ color: C.success, fontSize: 13, textAlign: 'center', marginTop: 4 }}>
              Tugas sudah disetujui oleh pembuat proyek.
            </Text>
          ) : !isAssignee ? (
            <Text style={{ color: C.muted, fontSize: 13, textAlign: 'center', marginTop: 4 }}>
              {assigneeEmail
                ? `Tugas ini dikerjakan oleh ${assigneeEmail}.`
                : 'Pembuat proyek belum menetapkan penerima tugas ini.'}
            </Text>
          ) : null}
        </>
      )}
    </Page>
  );
}
