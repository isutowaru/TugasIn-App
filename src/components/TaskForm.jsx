import React, { useEffect, useRef, useState } from 'react';
import { Alert, Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, Chip, Field, Label } from './UI';
import CategoryModal from './CategoryModal';
import { C, categories as builtInCategories, defaultPriority, priorities, priorityColors, statuses } from '../constants/theme';
import {
  getCalendarMonth,
  getLocalDateKey,
  isValidCalendarDate,
  parseLocalDateKey,
  shiftCalendarMonth,
} from '../utils/date';
import { getTaskErrorMessage } from '../services/taskFirestore';

const statusTints = { 'To Do': C.warning, 'In Progress': C.primary, Completed: C.success };
const weekdayLabels = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function formatDateKey(year, monthIndex, day) {
  return `${String(year).padStart(4, '0')}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function DeadlineCalendarModal({ visible, dateKey, onClose, onSelect }) {
  const [month, setMonth] = useState(() => {
    const selectedDate = parseLocalDateKey(dateKey) || new Date();
    return parseLocalDateKey(formatDateKey(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1
    ));
  });

  useEffect(() => {
    if (!visible) return;

    const selectedDate = parseLocalDateKey(dateKey) || new Date();
    setMonth(parseLocalDateKey(formatDateKey(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1
    )));
  }, [dateKey, visible]);

  const calendar = getCalendarMonth(month.getFullYear(), month.getMonth());
  const shiftMonth = (amount) => {
    const target = shiftCalendarMonth(month.getFullYear(), month.getMonth(), amount);
    if (!target) return;

    setMonth(parseLocalDateKey(formatDateKey(target.year, target.monthIndex, 1)));
  };
  const chooseDay = (day) => {
    onSelect(formatDateKey(month.getFullYear(), month.getMonth(), day));
  };
  const monthLabel = month.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(32,36,58,0.38)', justifyContent: 'center', padding: 18 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Tutup kalender"
          onPress={onClose}
          style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        />
        <View style={{ width: '100%', maxWidth: 420, alignSelf: 'center', borderRadius: 20, backgroundColor: C.white, padding: 18 }}>
          <Text style={{ color: C.text, fontSize: 18, fontWeight: '800', marginBottom: 18 }}>
            Pilih deadline
          </Text>

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bulan sebelumnya"
              hitSlop={10}
              onPress={() => shiftMonth(-1)}
              style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="chevron-back" size={19} color={C.text} />
            </Pressable>
            <Text style={{ color: C.text, fontSize: 16, fontWeight: '800' }}>
              {monthLabel}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Bulan berikutnya"
              hitSlop={10}
              onPress={() => shiftMonth(1)}
              style={{ width: 38, height: 38, borderRadius: 13, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}
            >
              <Ionicons name="chevron-forward" size={19} color={C.text} />
            </Pressable>
          </View>

          <View style={{ flexDirection: 'row', marginBottom: 8 }}>
            {weekdayLabels.map((weekday) => (
              <Text
                key={weekday}
                style={{ width: `${100 / 7}%`, color: C.muted, fontSize: 10, fontWeight: '800', textAlign: 'center' }}
              >
                {weekday}
              </Text>
            ))}
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {(calendar?.days ?? []).map((day, index) => {
              if (!day) {
                return <View key={`blank-${index}`} style={{ width: `${100 / 7}%`, height: 42 }} />;
              }

              const dayKey = formatDateKey(month.getFullYear(), month.getMonth(), day);
              const selected = dayKey === dateKey;
              return (
                <Pressable
                  key={day}
                  accessibilityRole="button"
                  accessibilityLabel={parseLocalDateKey(dayKey).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                  onPress={() => chooseDay(day)}
                  style={{ width: `${100 / 7}%`, height: 42, alignItems: 'center', justifyContent: 'center' }}
                >
                  <View style={{ width: 34, height: 34, borderRadius: 12, backgroundColor: selected ? C.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: selected ? C.white : C.text, fontSize: 13, fontWeight: selected ? '800' : '500' }}>
                      {day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={{ flexDirection: 'row', gap: 9, marginTop: 16 }}>
            <Button title="Batal" outline onPress={onClose} style={{ flex: 1 }} />
            <Button
              title="Hari ini"
              onPress={() => onSelect(getLocalDateKey())}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function TaskForm({
  initial,
  submitLabel,
  onSubmit,
  showStatus = true,
  showCategory = true,
  categories = builtInCategories,
  onAddCategory,
}) {
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [deadline, setDeadline] = useState(initial?.deadline || getLocalDateKey());
  const [category, setCategory] = useState(initial?.category || categories[0]);
  const [priority, setPriority] = useState(initial?.priority || defaultPriority);
  const [status, setStatus] = useState(initial?.status || 'To Do');
  const [deadlinePickerVisible, setDeadlinePickerVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const deadlineDate = parseLocalDateKey(deadline);
  const deadlineLabel = deadlineDate
    ? deadlineDate.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
    : 'Pilih tanggal';

  const submit = async () => {
    if (submittingRef.current) return;
    if (!title.trim()) return Alert.alert('Judul diperlukan', 'Isi judul tugas terlebih dahulu.');
    if (typeof deadline !== 'string' || !deadline.trim()) return Alert.alert('Deadline diperlukan', 'Isi tanggal deadline tugas terlebih dahulu.');
    if (!isValidCalendarDate(deadline)) return Alert.alert('Tanggal tidak valid', 'Gunakan tanggal kalender valid dengan format YYYY-MM-DD.');

    submittingRef.current = true;
    setSubmitting(true);

    try {
      const task = {
        title: title.trim(),
        description: description.trim(),
        deadline,
        priority,
      };
      if (showCategory) task.category = category;
      if (showStatus) task.status = status;
      await onSubmit(task);
    } catch (error) {
      Alert.alert('Gagal menyimpan tugas', getTaskErrorMessage(error));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };
  const choices = (label, values, selected, setValue, tints) => (
    <View style={{ marginBottom: 21 }}>
      <Label>{label}</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {values.map((value) => <Chip key={value} label={value} active={selected === value} color={tints?.[value]} onPress={() => setValue(value)} />)}
      </View>
    </View>
  );

  return (
    <View>
      <Field label="Judul tugas" value={title} onChangeText={setTitle} placeholder="Contoh: Review materi UTS" />
      <Field label="Deskripsi" value={description} onChangeText={setDescription} placeholder="Tambahkan detail tugas..." multiline />
      <View style={{ marginBottom: 17 }}>
        <Text style={{ color: C.text, fontSize: 13, fontWeight: '700', marginBottom: 8 }}>
          Deadline
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Pilih deadline, saat ini ${deadlineLabel}`}
          onPress={() => setDeadlinePickerVisible(true)}
          style={{ minHeight: 54, flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 14, borderColor: C.border, borderWidth: 1, paddingHorizontal: 14 }}
        >
          <Ionicons name="calendar-outline" size={19} color={C.primary} />
          <Text style={{ flex: 1, color: C.text, fontSize: 14, marginLeft: 10 }}>
            {deadlineLabel}
          </Text>
          <Ionicons name="chevron-down" size={18} color={C.muted} />
        </Pressable>
      </View>
      <DeadlineCalendarModal
        visible={deadlinePickerVisible}
        dateKey={deadline}
        onClose={() => setDeadlinePickerVisible(false)}
        onSelect={(dateKey) => {
          setDeadline(dateKey);
          setDeadlinePickerVisible(false);
        }}
      />
      {showCategory ? (
        <View style={{ marginBottom: 21 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <Label style={{ marginBottom: 0 }}>Kategori</Label>
            {onAddCategory ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => setCategoryModalVisible(true)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4, paddingLeft: 8 }}
              >
                <Ionicons name="add-circle-outline" size={17} color={C.primary} />
                <Text style={{ color: C.primary, fontSize: 12, fontWeight: '700' }}>
                  Tambah
                </Text>
              </Pressable>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {categories.map((value) => (
              <Chip
                key={value}
                label={value}
                active={category === value}
                onPress={() => setCategory(value)}
              />
            ))}
          </View>
          {onAddCategory ? (
            <CategoryModal
              visible={categoryModalVisible}
              onClose={() => setCategoryModalVisible(false)}
              onSubmit={onAddCategory}
              onAdded={setCategory}
            />
          ) : null}
        </View>
      ) : null}
      {choices('Prioritas', priorities, priority, setPriority, priorityColors)}
      {showStatus ? choices('Status', statuses, status, setStatus, statusTints) : null}
      <Button title={submitLabel} icon="checkmark" onPress={submitting ? undefined : submit} style={{ marginTop: 2 }} />
    </View>
  );
}
