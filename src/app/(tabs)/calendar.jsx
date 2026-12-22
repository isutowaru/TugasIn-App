import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, EmptyState, Heading, Page, styles as uiStyles } from '../../components/UI';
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
  const { tasks, loading, error } = useTasks();
  const calendarMonth = getCalendarMonth(month.getFullYear(), month.getMonth());
  const days = calendarMonth?.days ?? [];
  const selectedTasks = useMemo(
    () => tasks.filter((task) => typeof task.deadline === 'string' && task.deadline === selected),
    [tasks, selected]
  );
  const taskDays = useMemo(
    () => new Set(
      tasks
        .map((task) => task.deadline)
        .filter((deadline) => typeof deadline === 'string' && isValidCalendarDate(deadline))
    ),
    [tasks]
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

  if (loading) {
    return <Page><Heading title="Kalender" subtitle="Memuat jadwal tugas" /><EmptyState loading title="Memuat data tugas..." description="Mohon tunggu sebentar." /></Page>;
  }

  if (error) {
    return <Page><Heading title="Kalender" subtitle="Jadwal tidak dapat dimuat" /><EmptyState icon="alert-circle-outline" title="Gagal memuat data" description={error} /></Page>;
  }

  return (
    <Page>
      <Heading title="Kalender" subtitle="Lihat jadwal dan tenggat tugasmu" />
      <Card style={{ padding: 17 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <Button
            title="Bulan sebelumnya"
            accessibilityLabel="Bulan sebelumnya"
            icon="chevron-back"
            iconSize={19}
            iconColor={C.text}
            iconOnly
            onPress={() => shift(-1)}
            style={{ width: 48, height: 48, minWidth: 48, minHeight: 48, borderRadius: 12, backgroundColor: C.surface, paddingHorizontal: 0 }}
          />
          <Text accessibilityRole="header" style={{ flex: 1, minWidth: 0, color: C.text, fontWeight: '800', fontSize: 16, textAlign: 'center' }}>{month.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}</Text>
          <Button
            title="Bulan berikutnya"
            accessibilityLabel="Bulan berikutnya"
            icon="chevron-forward"
            iconSize={19}
            iconColor={C.text}
            iconOnly
            onPress={() => shift(1)}
            style={{ width: 48, height: 48, minWidth: 48, minHeight: 48, borderRadius: 12, backgroundColor: C.surface, paddingHorizontal: 0 }}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}
          style={{ flexGrow: 0 }}
        >
          <View style={{ width: 336 }}>
            <View style={{ flexDirection: 'row', marginBottom: 8 }}>
              {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => (
                <Text key={day} style={{ width: 48, height: 48, textAlign: 'center', textAlignVertical: 'center', color: C.muted, fontSize: 10, fontWeight: '800' }}>{day}</Text>
              ))}
            </View>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {days.map((day, index) => {
                if (!day) return <View key={`blank-${index}`} style={{ width: 48, height: 48 }} />;
                const dateKey = getLocalDateKey(new Date(month.getFullYear(), month.getMonth(), day));
                const active = dateKey === selected;
                const hasTasks = taskDays.has(dateKey);
                return (
                  <Pressable
                    key={day}
                    onPress={() => selectDay(day)}
                    accessibilityRole="button"
                    accessibilityLabel={`${new Date(month.getFullYear(), month.getMonth(), day).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${hasTasks ? ', ada tugas yang tenggatnya pada tanggal ini' : ''}`}
                    accessibilityState={{ selected: active }}
                    aria-pressed={active}
                    style={({ pressed }) => [
                      { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
                      pressed && uiStyles.pressed,
                    ]}
                  >
                    <View style={{ width: 34, height: 34, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: active ? C.primary : 'transparent' }}>
                      <Text style={{ color: active ? C.white : C.text, fontWeight: active ? '800' : '500', fontSize: 13 }}>{day}</Text>
                    </View>
                    {hasTasks ? <View style={{ position: 'absolute', bottom: 1, width: 4, height: 4, borderRadius: 2, backgroundColor: active ? C.white : C.primary }} /> : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </Card>
      <View style={{ marginTop: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <Text style={{ flex: 1, minWidth: 0, color: C.text, fontSize: 17, fontWeight: '800' }}>Tugas · {selectedLabel}</Text>
          <Text style={{ color: C.muted, fontSize: 12, flexShrink: 0 }}>{selectedTasks.length} tugas</Text>
        </View>
        {selectedTasks.map((task) => <TaskCard key={task.id} task={task} onPress={() => router.push(`/task/${task.id}`)} compact />)}
        {selectedTasks.length === 0 ? <EmptyState icon="sunny-outline" title="Hari yang lebih lega" description="Belum ada tugas terjadwal pada tanggal ini." action={<Button title="Tambah tugas" icon="add" onPress={() => router.push('/task/add')} outline style={{ marginTop: 15 }} />} /> : null}
      </View>
    </Page>
  );
}
