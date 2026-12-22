import React, { useMemo, useState } from 'react';
import { Text, View, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, EmptyState, Heading, Page } from '../../components/UI';
import TaskCard from '../../components/TaskCard';
import { C } from '../../constants/theme';
import { useTasks } from '../../context/TaskContext';
import {
  getCalendarMonth,
  getLocalDateKey,
  getSelectedDateInMonth,
  isValidCalendarDate,
  shiftCalendarMonth,
} from '../../utils/date';

export default function Calendar() {
  const [month, setMonth] = useState(() => { const date = new Date(); return new Date(date.getFullYear(), date.getMonth(), 1); });
  const [selected, setSelected] = useState(() => getLocalDateKey(new Date()));
  const [preferredDay, setPreferredDay] = useState(() => new Date().getDate());
  const {
    tasks,
    groupTasks,
    groupTaskLoading,
    groupTaskError,
    updateTask,
  } = useTasks();
  const allTasks = useMemo(() => [...tasks, ...groupTasks], [tasks, groupTasks]);
  const calendarMonth = getCalendarMonth(month.getFullYear(), month.getMonth());
  const days = calendarMonth?.days ?? [];
  const selectedTasks = useMemo(
    () => allTasks.filter((task) => typeof task.deadline === 'string' && task.deadline === selected),
    [allTasks, selected]
  );
  const taskDays = useMemo(
    () => new Set(
      allTasks
        .map((task) => task.deadline)
        .filter((deadline) => typeof deadline === 'string' && isValidCalendarDate(deadline))
    ),
    [allTasks]
  );
  const shift = (amount) => {
    const target = shiftCalendarMonth(month.getFullYear(), month.getMonth(), amount);
    if (!target) return;

    const targetMonth = new Date(target.year, target.monthIndex, 1);
    const selectedDate = getSelectedDateInMonth(target.year, target.monthIndex, preferredDay);
    if (!selectedDate) return;

    setMonth(targetMonth);
    setSelected(selectedDate);
  };
  const selectDay = (day) => {
    setPreferredDay(day);
    setSelected(getLocalDateKey(new Date(month.getFullYear(), month.getMonth(), day)));
  };
  const selectedLabel = new Date(`${selected}T12:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' });

  return (
    <Page>
      <Heading title="Kalender" subtitle="Lihat jadwal dan tenggat tugasmu" />
      {groupTaskLoading ? (
        <Text style={{ color: C.muted, fontSize: 12, marginBottom: 10 }}>
          Memuat tugas kelompok yang ditugaskan kepadamu...
        </Text>
      ) : null}
      {groupTaskError ? (
        <Card style={{ borderColor: C.danger }}>
          <Text style={{ color: C.danger, fontSize: 12, lineHeight: 18 }}>
            Tugas kelompok tidak dapat dimuat: {groupTaskError}
          </Text>
        </Card>
      ) : null}
      <Card style={{ padding: 17 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Pressable onPress={() => shift(-1)} hitSlop={10} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="chevron-back" size={19} color={C.text} /></Pressable>
          <Text style={{ color: C.text, fontWeight: '800', fontSize: 16 }}>{month.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</Text>
          <Pressable onPress={() => shift(1)} hitSlop={10} style={{ width: 36, height: 36, borderRadius: 12, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}><Ionicons name="chevron-forward" size={19} color={C.text} /></Pressable>
        </View>
        <View style={{ flexDirection: 'row', marginBottom: 8 }}>
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => <Text key={day} style={{ width: `${100 / 7}%`, textAlign: 'center', color: C.muted, fontSize: 10, fontWeight: '800' }}>{day}</Text>)}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {days.map((day, index) => {
            if (!day) return <View key={`blank-${index}`} style={{ width: `${100 / 7}%`, height: 44 }} />;
            const dateKey = getLocalDateKey(new Date(month.getFullYear(), month.getMonth(), day));
            const active = dateKey === selected;
            const hasTasks = taskDays.has(dateKey);
            return (
              <Pressable key={day} onPress={() => selectDay(day)} style={{ width: `${100 / 7}%`, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <View style={{ width: 34, height: 34, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? C.primary : 'transparent' }}>
                  <Text style={{ color: active ? C.white : C.text, fontWeight: active ? '800' : '500', fontSize: 13 }}>{day}</Text>
                </View>
                {hasTasks ? <View style={{ position: 'absolute', bottom: 1, width: 4, height: 4, borderRadius: 2, backgroundColor: active ? C.white : C.primary }} /> : null}
              </Pressable>
            );
          })}
        </View>
      </Card>
      <View style={{ marginTop: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <Text style={{ color: C.text, fontSize: 17, fontWeight: '800' }}>Tugas · {selectedLabel}</Text>
          <Text style={{ color: C.muted, fontSize: 12 }}>{selectedTasks.length} tugas</Text>
        </View>
        {selectedTasks.map((task) => (
          <TaskCard
            key={task.groupId ? `${task.groupId}-${task.id}` : task.id}
            task={task}
            caption={task.groupName ? `Kelompok: ${task.groupName}` : undefined}
            onPress={() => router.push(task.groupId
              ? `/group/${task.groupId}/task/${task.id}`
              : `/task/${task.id}`)}
            onStatusChange={task.groupId ? undefined : updateTask}
            compact
          />
        ))}
        {selectedTasks.length === 0 ? <EmptyState icon="sunny-outline" title="Hari yang lebih lega" description="Belum ada tugas terjadwal pada tanggal ini." action={<Button title="Tambah tugas" icon="add" onPress={() => router.push('/task/add')} outline style={{ marginTop: 15 }} />} /> : null}
      </View>
    </Page>
  );
}
