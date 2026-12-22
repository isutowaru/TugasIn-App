import React, { useMemo } from 'react';
import { ActivityIndicator, Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, Heading, Page } from '../../components/UI';
import TaskCard from '../../components/TaskCard';
import { C } from '../../constants/theme';
import { useTasks } from '../../context/TaskContext';
import { useFocusGuard } from '../../context/FocusGuardContext';
import { isValidCalendarDate } from '../../utils/date';

export default function Home() {
  const {
    tasks,
    groupTasks,
    groupTaskLoading,
    groupTaskError,
    user,
    updateTask,
    loading,
    error,
  } = useTasks();
  const {
    locked: focusLocked,
    overdueTasks: lockedTasks,
    reason: lockReason,
  } = useFocusGuard();
  const allTasks = useMemo(() => [...tasks, ...groupTasks], [tasks, groupTasks]);
  const done = allTasks.filter((task) => task.status === 'Completed').length;
  const pending = allTasks.length - done;
  const percent = allTasks.length ? Math.round(done / allTasks.length * 100) : 0;
  const upcoming = useMemo(
    () => allTasks
      .filter((task) =>
        task.status !== 'Completed'
        && typeof task.deadline === 'string'
        && isValidCalendarDate(task.deadline)
      )
      .sort((a, b) => a.deadline.localeCompare(b.deadline))
      .slice(0, 3),
    [allTasks]
  );
  const now = new Date();
  const greeting = now.getHours() < 11 ? 'Selamat pagi,' : now.getHours() < 15 ? 'Selamat siang,' : now.getHours() < 19 ? 'Selamat sore,' : 'Selamat malam,';
  const date = now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' });
  const stats = [
    { label: 'Total tugas', value: allTasks.length, icon: 'layers-outline', color: C.primary },
    { label: 'Selesai', value: done, icon: 'checkmark-circle-outline', color: C.success },
    { label: 'Belum selesai', value: pending, icon: 'time-outline', color: C.warning },
  ];

  if (loading || groupTaskLoading) {
    return (
      <Page>
        <Heading title="Dashboard" subtitle="Memuat ringkasan tugas" />
        <View style={{ minHeight: 220, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={C.primary} />
          <Text style={{ color: C.muted, fontSize: 13, marginTop: 12 }}>Memuat data tugas...</Text>
        </View>
      </Page>
    );
  }

  if (error) {
    return (
      <Page>
        <Heading title="Dashboard" subtitle="Ringkasan tugas tidak dapat dimuat" />
        <EmptyState
          icon="alert-circle-outline"
          title="Gagal memuat data"
          description={error}
        />
      </Page>
    );
  }

  return (
    <Page>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 23 }}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text style={{ color: C.muted, fontSize: 13, fontWeight: '600' }}>{greeting}</Text>
          <Text style={{ color: C.text, fontSize: 25, fontWeight: '900', marginTop: 4 }}>{user.name.split(' ')[0]}</Text>
          <Text style={{ color: C.muted, fontSize: 12, marginTop: 6 }}>{date}</Text>
        </View>
        <View style={{ width: 48, height: 48, borderRadius: 17, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="notifications-outline" size={21} color={C.primary} />
        </View>
      </View>

      {groupTaskError ? (
        <Card style={{ borderColor: C.danger }}>
          <Text style={{ color: C.danger, fontSize: 12, lineHeight: 18 }}>
            Tugas kelompok tidak dapat dimuat: {groupTaskError}
          </Text>
        </Card>
      ) : null}

      {focusLocked ? (
        <Card style={{ backgroundColor: '#FFF1F2', borderColor: '#F8D5D9' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: '#F8D5D9', alignItems: 'center', justifyContent: 'center', marginRight: 11 }}>
              <Ionicons name="lock-closed" size={17} color={C.danger} />
            </View>
            <Text style={{ color: C.danger, fontSize: 15, fontWeight: '800', flex: 1 }}>
              Mode fokus terkunci
            </Text>
          </View>
          <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 10 }}>
            {lockReason || `${lockedTasks.length} tugas kelompok sudah melewati deadline dan belum disetujui pembuat proyek.`}
          </Text>
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 8 }}>
            Instagram, Facebook, dan TikTok diblokir sampai tugas selesai dan disetujui pembuat proyek.
          </Text>
          <Button
            title="Lihat tugas yang harus diselesaikan"
            icon="arrow-forward"
            onPress={() => router.push('/focus-locked')}
            style={{ marginTop: 14 }}
          />
        </Card>
      ) : null}

      <Card style={{ backgroundColor: C.primary, borderColor: C.primary, padding: 20, overflow: 'hidden' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ color: '#E4E8FF', fontSize: 13, fontWeight: '600' }}>Progress tugas</Text>
            <Text style={{ color: C.white, fontSize: 31, fontWeight: '900', marginTop: 5 }}>{percent}<Text style={{ fontSize: 17 }}>%</Text><Text style={{ fontSize: 13, fontWeight: '500' }}>  selesai</Text></Text>
          </View>
          <View style={{ width: 54, height: 54, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="trending-up" size={26} color={C.white} />
          </View>
        </View>
        <View style={{ height: 8, backgroundColor: '#8294FF', borderRadius: 9, marginTop: 17, overflow: 'hidden' }}>
          <View style={{ height: '100%', width: `${percent}%`, backgroundColor: C.white, borderRadius: 9 }} />
        </View>
        <Text style={{ color: '#E4E8FF', fontSize: 12, marginTop: 9 }}>{done} dari {allTasks.length} tugas sudah diselesaikan</Text>
      </Card>

      <View style={{ flexDirection: 'row', gap: 9, marginTop: 13, marginBottom: 27 }}>
        {stats.map((stat) => (
          <Card key={stat.label} style={{ flex: 1, padding: 12, marginBottom: 0 }}>
            <View style={{ width: 30, height: 30, borderRadius: 10, backgroundColor: `${stat.color}18`, alignItems: 'center', justifyContent: 'center', marginBottom: 10 }}>
              <Ionicons name={stat.icon} size={16} color={stat.color} />
            </View>
            <Text style={{ fontSize: 20, fontWeight: '900', color: C.text }}>{stat.value}</Text>
            <Text style={{ fontSize: 10, color: C.muted, marginTop: 4 }}>{stat.label}</Text>
          </Card>
        ))}
      </View>

      <Button
        title="Buka Fokus Mode"
        icon="timer-outline"
        outline
        onPress={() => router.push('/focus')}
        style={{ marginBottom: 20 }}
      />

      <Heading title="Tugas mendatang" subtitle="Tenggat terdekat yang perlu diperhatikan" right={<Pressable onPress={() => router.push('/(tabs)/tasks')}><Text style={{ color: C.primary, fontSize: 12, fontWeight: '800' }}>Lihat semua</Text></Pressable>} />
      {upcoming.map((task) => (
        <TaskCard
          key={task.groupId ? `${task.groupId}-${task.id}` : task.id}
          task={task}
          caption={task.groupName ? `Kelompok: ${task.groupName}` : undefined}
          onPress={() => router.push(task.groupId
            ? `/group/${task.groupId}/task/${task.id}`
            : `/task/${task.id}`)}
          onStatusChange={task.groupId ? undefined : updateTask}
        />
      ))}
      {upcoming.length === 0 ? (
        <EmptyState
          icon={allTasks.length === 0 ? 'clipboard-outline' : done === allTasks.length ? 'checkmark-done-outline' : 'calendar-outline'}
          title={allTasks.length === 0 ? 'Belum ada tugas' : done === allTasks.length ? 'Semua tugas selesai!' : 'Belum ada tugas mendatang'}
          description={allTasks.length === 0
            ? 'Tambahkan tugas pertamamu dan mulai atur aktivitas dengan lebih terarah.'
            : done === allTasks.length
              ? 'Keren, kamu sudah menyelesaikan semua tugas.'
              : 'Tidak ada tugas aktif dengan deadline kalender yang valid.'}
        />
      ) : null}
      <Button title="Tambah tugas baru" icon="add" onPress={() => router.push('/task/add')} style={{ marginTop: 8 }} />
    </Page>
  );
}
