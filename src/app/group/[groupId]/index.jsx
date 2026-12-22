import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, Field, Heading, Page } from '../../../components/UI';
import TaskCard from '../../../components/TaskCard';
import { C } from '../../../constants/theme';
import { useTasks } from '../../../context/TaskContext';
import {
  getGroupErrorMessage,
  inviteGroupMember,
  removeGroupMember,
  subscribeToGroup,
  subscribeToGroupInvitations,
  subscribeToGroupTasks,
} from '../../../services/groupService';

function getRouteParam(value) {
  return Array.isArray(value) ? value[0] : value;
}

export default function GroupDetails() {
  const { groupId: rawGroupId } = useLocalSearchParams();
  const groupId = getRouteParam(rawGroupId);
  const { user } = useTasks();
  const [group, setGroup] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [groupLoading, setGroupLoading] = useState(true);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [groupError, setGroupError] = useState(null);
  const [tasksError, setTasksError] = useState(null);
  const [invitationError, setInvitationError] = useState(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);

  useEffect(() => {
    if (!groupId || !user?.uid) return undefined;

    let active = true;
    let unsubscribeGroup = () => {};
    let unsubscribeTasks = () => {};

    try {
      unsubscribeGroup = subscribeToGroup(
        groupId,
        (nextGroup) => {
          if (!active) return;
          setGroup(nextGroup);
          setGroupLoading(false);
          setGroupError(null);
        },
        (error) => {
          if (!active) return;
          setGroupLoading(false);
          setGroupError(getGroupErrorMessage(error));
        }
      );
    } catch (error) {
      setGroupLoading(false);
      setGroupError(getGroupErrorMessage(error));
    }

    try {
      unsubscribeTasks = subscribeToGroupTasks(
        groupId,
        (nextTasks) => {
          if (!active) return;
          setTasks(nextTasks);
          setTasksLoading(false);
          setTasksError(null);
        },
        (error) => {
          if (!active) return;
          setTasksLoading(false);
          setTasksError(getGroupErrorMessage(error));
        }
      );
    } catch (error) {
      setTasksLoading(false);
      setTasksError(getGroupErrorMessage(error));
    }

    return () => {
      active = false;
      unsubscribeGroup();
      unsubscribeTasks();
    };
  }, [groupId, user?.uid]);

  useEffect(() => {
    if (!groupId || !group || group.ownerUid !== user?.uid) {
      setInvitations([]);
      return undefined;
    }

    let active = true;
    let unsubscribe = () => {};
    try {
      unsubscribe = subscribeToGroupInvitations(
        groupId,
        (nextInvitations) => {
          if (!active) return;
          setInvitations(nextInvitations.filter((invitation) => invitation.status === 'pending'));
          setInvitationError(null);
        },
        (error) => {
          if (active) setInvitationError(getGroupErrorMessage(error));
        }
      );
    } catch (error) {
      setInvitationError(getGroupErrorMessage(error));
    }

    return () => {
      active = false;
      unsubscribe();
    };
  }, [group, groupId, user?.uid]);

  const sendInvitation = async () => {
    if (sendingInvite || !group || !user) return;
    setSendingInvite(true);
    try {
      await inviteGroupMember(group, user, inviteEmail);
      setInviteEmail('');
      Alert.alert('Undangan terkirim', 'Undangan akan muncul di tab Kelompok milik penerima setelah ia masuk dengan email tersebut.');
    } catch (error) {
      Alert.alert('Gagal mengundang anggota', getGroupErrorMessage(error));
    } finally {
      setSendingInvite(false);
    }
  };

  const confirmRemoveMember = (memberUid, memberEmail) => Alert.alert(
    'Keluarkan anggota?',
    `${memberEmail} tidak akan dapat melihat proyek ini lagi.`,
    [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluarkan',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeGroupMember(group.id, user.uid, memberUid);
          } catch (error) {
            Alert.alert('Gagal mengeluarkan anggota', getGroupErrorMessage(error));
          }
        },
      },
    ]
  );

  if (groupLoading || tasksLoading) {
    return (
      <Page>
        <Heading title="Proyek kelompok" subtitle="Memuat proyek..." />
        <View style={{ paddingVertical: 50, alignItems: 'center' }}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      </Page>
    );
  }

  if (groupError || !group) {
    return (
      <Page>
        <Heading title="Proyek kelompok" />
        <EmptyState
          icon="alert-circle-outline"
          title="Proyek tidak dapat dibuka"
          description={groupError || 'Proyek tidak ditemukan atau akun ini bukan anggota.'}
          action={<Button title="Kembali ke kelompok" icon="arrow-back" onPress={() => router.back()} outline style={{ marginTop: 15 }} />}
        />
      </Page>
    );
  }

  const isOwner = group.ownerUid === user?.uid;
  const addTaskPath = `/group/${group.id}/task/add`;
  const memberEmailByUid = new Map(
    group.memberUids.map((memberUid, index) => [memberUid, group.memberEmails[index]])
  );

  return (
    <Page>
      <Heading
        title={group.name}
        subtitle={`${group.memberUids.length} anggota · ${tasks.length} tugas`}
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

      {isOwner ? (
        <Card>
          <Text style={{ color: C.text, fontSize: 16, fontWeight: '800', marginBottom: 4 }}>
            Undang anggota
          </Text>
          <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19, marginBottom: 14 }}>
            Undangan muncul di aplikasi penerima saat ia masuk memakai email yang diundang.
          </Text>
          <Field
            label="Email anggota"
            value={inviteEmail}
            onChangeText={setInviteEmail}
            placeholder="nama@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={254}
          />
          <Button
            title={sendingInvite ? 'Mengirim...' : 'Kirim undangan'}
            icon="mail-outline"
            onPress={sendingInvite ? undefined : sendInvitation}
          />
          {invitationError ? (
            <Text style={{ color: C.danger, fontSize: 12, lineHeight: 18, marginTop: 10 }}>
              {invitationError}
            </Text>
          ) : invitations.length > 0 ? (
            <View style={{ marginTop: 16 }}>
              <Text style={{ color: C.text, fontWeight: '700', fontSize: 13, marginBottom: 8 }}>
                Menunggu jawaban
              </Text>
              {invitations.map((invitation) => (
                <Text key={invitation.id} style={{ color: C.muted, fontSize: 12, paddingVertical: 4 }}>
                  {invitation.invitedEmail}
                </Text>
              ))}
            </View>
          ) : null}
        </Card>
      ) : (
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ionicons name="person-circle-outline" size={23} color={C.primary} />
          <Text style={{ flex: 1, color: C.muted, fontSize: 13 }}>
            Pembuat proyek: {group.ownerEmail || 'anggota'}
          </Text>
        </Card>
      )}

      <Card>
        <Text style={{ color: C.text, fontSize: 15, fontWeight: '800', marginBottom: 10 }}>
          Anggota proyek
        </Text>
        {group.memberEmails.map((email, index) => {
          const memberUid = group.memberUids[index];
          const isProjectOwner = memberUid === group.ownerUid;
          return (
            <View
              key={memberUid}
              style={{ minHeight: 40, flexDirection: 'row', alignItems: 'center', gap: 9 }}
            >
              <Ionicons
                name={isProjectOwner ? 'person-circle' : 'person-circle-outline'}
                size={21}
                color={isProjectOwner ? C.primary : C.muted}
              />
              <Text style={{ flex: 1, color: C.text, fontSize: 13 }}>
                {email}
                {isProjectOwner ? ' · Pembuat' : ''}
              </Text>
              {isOwner && !isProjectOwner ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Keluarkan ${email}`}
                  hitSlop={8}
                  onPress={() => confirmRemoveMember(memberUid, email)}
                >
                  <Ionicons name="close-circle-outline" size={20} color={C.danger} />
                </Pressable>
              ) : null}
            </View>
          );
        })}
      </Card>

      <Heading
        title="Tugas proyek"
        subtitle="Semua anggota melihat tugas; penerima mengerjakan dan pembuat menyetujui"
        right={isOwner ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Tambah tugas proyek"
            onPress={() => router.push(addTaskPath)}
            style={{ width: 44, height: 44, borderRadius: 15, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' }}
          >
            <Ionicons name="add" size={25} color={C.white} />
          </Pressable>
        ) : null}
      />

      {tasksError ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Tugas proyek tidak dapat dimuat"
          description={tasksError}
        />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon="clipboard-outline"
          title="Belum ada tugas proyek"
          description={isOwner
            ? 'Buat tugas dan tugaskan ke salah satu anggota proyek.'
            : 'Pembuat proyek akan menambahkan tugas untuk anggota.'}
          action={isOwner
            ? <Button title="Tambah tugas" icon="add" onPress={() => router.push(addTaskPath)} style={{ marginTop: 15 }} />
            : null}
        />
      ) : tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          caption={task.assigneeUid
            ? `Ditugaskan: ${memberEmailByUid.get(task.assigneeUid) || 'anggota yang sudah keluar'}`
            : 'Belum ditugaskan'}
          onPress={() => router.push(`/group/${group.id}/task/${task.id}`)}
        />
      ))}
    </Page>
  );
}
