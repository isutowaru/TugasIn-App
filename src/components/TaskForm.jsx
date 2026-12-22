import React, { useRef, useState } from 'react';
import { View } from 'react-native';
import { Button, Chip, Field, Label, useAppAlert } from './UI';
import { C, categories, defaultPriority, priorities, priorityColors, statuses } from '../constants/theme';
import { getLocalDateKey, isValidCalendarDate } from '../utils/date';

const statusTints = { 'To Do': C.warning, 'In Progress': C.primary, Completed: C.success };

export default function TaskForm({ initial, submitLabel, onSubmit }) {
  const showAlert = useAppAlert();
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [deadline, setDeadline] = useState(initial?.deadline || getLocalDateKey());
  const [category, setCategory] = useState(initial?.category || categories[0]);
  const [priority, setPriority] = useState(initial?.priority || defaultPriority);
  const [status, setStatus] = useState(initial?.status || 'To Do');
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const submit = async () => {
    if (submittingRef.current) return;
    if (!title.trim()) return showAlert('Judul diperlukan', 'Isi judul tugas terlebih dahulu.');
    if (typeof deadline !== 'string' || !deadline.trim()) return showAlert('Deadline diperlukan', 'Isi tanggal deadline tugas terlebih dahulu.');
    if (!isValidCalendarDate(deadline)) return showAlert('Tanggal tidak valid', 'Gunakan tanggal kalender valid dengan format YYYY-MM-DD.');

    submittingRef.current = true;
    setSubmitting(true);

    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        deadline,
        category,
        priority,
        status,
      });
    } catch {
      showAlert('Gagal menyimpan tugas', 'Tugas belum disimpan. Periksa kembali lalu coba lagi.');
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
      <Field label="Deadline (YYYY-MM-DD)" value={deadline} onChangeText={setDeadline} placeholder="2026-11-02" maxLength={10} autoCapitalize="none" />
      {choices('Kategori', categories, category, setCategory)}
      {choices('Prioritas', priorities, priority, setPriority, priorityColors)}
      {choices('Status', statuses, status, setStatus, statusTints)}
      <Button
        title={submitLabel}
        icon="checkmark"
        onPress={submit}
        loading={submitting}
        disabled={submitting}
        loadingText="Menyimpan..."
        style={{ marginTop: 2 }}
      />
    </View>
  );
}
