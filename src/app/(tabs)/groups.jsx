import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, Field, Heading, Page } from '../../components/UI';
import { C } from '../../constants/theme';
import { useTasks } from '../../context/TaskContext';
import {
  createGroup,
  getGroupErrorMessage,
  respondToGroupInvitation,
  subscribeToUserGroups,
  subscribeToUserInvitations,
} from '../../services/groupService';

export default function Groups() {
  const { user } = useTasks();
  const [groups, setGroups] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [groupLoading, setGroupLoading] = useState(true);
  const [invitationLoading, setInvitationLoading] = useState(true);
  const [groupError, setGroupError] = useState(null);
  const [invitationError, setInvitationError] = useState(null);
  const [projectName, setProjectName] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user?.uid) return undefined;

    let unsubscribeGroups = () => {};
    let unsubscribeInvitations = () => {};
    setGroupLoading(true);
    setInvitationLoading(Boolean(user.email));

    try {
      unsubscribeGroups = subscribeToUserGroups(
        user.uid,
        (nextGroups) => {
          setGroups(nextGroups);
          setGroupLoading(false);
          setGroupError(null);
        },
        (error) => {
          setGroupLoading(false);
          setGroupError(getGroupErrorMessage(error));
        }
      );
    } catch (error) {
      setGroupLoading(false);
      setGroupError(getGroupErrorMessage(error));
    }

    if (user.email) {
      try {
        unsubscribeInvitations = subscribeToUserInvitations(
          user.email,
          (nextInvitations) => {
            setInvitations(nextInvitations);
            setInvitationLoading(false);
            setInvitationError(null);
          },
          (error) => {
            setInvitationLoading(false);
            setInvitationError(getGroupErrorMessage(error));
          }
        );
      } catch (error) {
        setInvitationLoading(false);
        setInvitationError(getGroupErrorMessage(error));
      }
    } else {
      setInvitations([]);
      setInvitationLoading(false);
    }

    return () => {
      unsubscribeGroups();
      unsubscribeInvitations();
    };
  }, [user?.email, user?.uid]);

  const createProject = async () => {
    if (creating) return;
    setCreating(true);

    try {
      const groupId = await createGroup(user?.uid, user?.email, projectName);
      setProjectName('');
      router.push(`/group/${groupId}`);
    } catch (error) {
      Alert.alert('Gagal membuat proyek', getGroupErrorMessage(error));
    } finally {
      setCreating(false);
    }
  };

  const respondToInvitation = async (invitation, response) => {
    try {
      await respondToGroupInvitation(invitation, user, response);
      if (response === 'accepted') {
        router.push(`/group/${invitation.groupId}`);
      }
    } catch (error) {
      Alert.alert('Undangan belum diproses', getGroupErrorMessage(error));
    }
  };

  return (
    <Page>
      <Heading
        title="Kelompok"
        subtitle="Kelola proyek dan tugas bersama"
      />

      <Card>
        <Text style={{ color: C.text, fontSize: 16, fontWeight: '800', marginBottom: 4 }}>
          Buat proyek kelompok
        </Text>
        <Text style={{ color: C.muted, fontSize: 13, lineHeight: 19, marginBottom: 15 }}>
          Tugas proyek tersimpan terpisah dari tugas pribadimu.
        </Text>
        <Field
          label="Nama proyek"
          value={projectName}
          onChangeText={setProjectName}
          placeholder="Contoh: Proyek akhir"
          maxLength={100}
          returnKeyType="done"
        />
        <Button
          title={creating ? 'Membuat proyek...' : 'Buat proyek'}
          icon="add"
          onPress={creating ? undefined : createProject}
        />
      </Card>

      <Heading title="Undangan masuk" subtitle="Undangan dikirim ke email akunmu" />
      {invitationError ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Undangan tidak dapat dimuat"
          description={invitationError}
        />
      ) : invitationLoading ? (
        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
          <ActivityIndicator color={C.primary} />
        </View>
      ) : invitations.length === 0 ? (
        <EmptyState
          icon="mail-open-outline"
          title="Belum ada undangan"
          description="Undangan proyek yang ditujukan ke email akunmu akan muncul di sini."
        />
      ) : invitations.map((invitation) => (
        <Card key={`${invitation.groupId}-${invitation.id}`}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 11 }}>
            <View style={{ width: 40, height: 40, borderRadius: 14, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="people" size={19} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.text, fontWeight: '800', fontSize: 15 }}>
                {invitation.groupName}
              </Text>
              <Text style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
                Undangan dari {invitation.invitedByEmail}
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 9, marginTop: 15 }}>
            <Button
              title="Tolak"
              outline
              onPress={() => respondToInvitation(invitation, 'declined')}
              style={{ flex: 1 }}
            />
            <Button
              title="Terima"
              onPress={() => respondToInvitation(invitation, 'accepted')}
              style={{ flex: 1 }}
            />
          </View>
        </Card>
      ))}

      <Heading title="Proyek saya" subtitle={`${groups.length} proyek`} />
      {groupError ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Proyek tidak dapat dimuat"
          description={groupError}
        />
      ) : groupLoading ? (
        <View style={{ paddingVertical: 20, alignItems: 'center' }}>
          <ActivityIndicator color={C.primary} />
        </View>
      ) : groups.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="Belum ada proyek kelompok"
          description="Buat proyek baru atau terima undangan dari anggota lain."
        />
      ) : groups.map((group) => {
        const owner = group.ownerUid === user?.uid;
        return (
          <Pressable
            key={group.id}
            accessibilityRole="button"
            onPress={() => router.push(`/group/${group.id}`)}
          >
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}>
              <View style={{ width: 46, height: 46, borderRadius: 16, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="folder-open-outline" size={21} color={C.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: C.text, fontWeight: '800', fontSize: 15 }}>
                  {group.name}
                </Text>
                <Text style={{ color: C.muted, fontSize: 12, marginTop: 4 }}>
                  {group.memberUids.length} anggota · {owner ? 'Pembuat' : 'Anggota'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={19} color={C.muted} />
            </Card>
          </Pressable>
        );
      })}
    </Page>
  );
}
