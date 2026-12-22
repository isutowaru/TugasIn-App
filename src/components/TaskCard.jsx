import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, priorityColors } from '../constants/theme';
import { Card } from './UI';
import { getTaskErrorMessage } from '../services/taskFirestore';

const statusColor = {
  'To Do': C.warning,
  'In Progress': C.primary,
  'Pending Review': C.purple,
  Completed: C.success,
};
export function StatusBadge({ value, priority = false }) {
  const color = (priority ? priorityColors : statusColor)[value] || C.muted;
  const icon = priority
    ? 'flag'
    : value === 'Completed'
      ? 'checkmark-circle'
      : value === 'Pending Review'
        ? 'hourglass-outline'
        : value === 'In Progress'
          ? 'time'
          : 'ellipse-outline';
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: `${color}18`, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 20 }}>
      <Ionicons name={icon} size={12} color={color} />
      <Text style={{ color, fontSize: 10, fontWeight: '800' }}>
        {priority ? `${value} priority` : value}
      </Text>
    </View>
  );
}

export default function TaskCard({
  task,
  onPress,
  onStatusChange,
  compact = false,
  caption,
}) {
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const nextStatus = task.status === 'To Do'
    ? 'In Progress'
    : task.status === 'In Progress'
      ? 'Completed'
      : null;

  const advanceStatus = async () => {
    if (!nextStatus || !onStatusChange || updatingStatus) return;

    setUpdatingStatus(true);
    try {
      const updatedTask = await onStatusChange(task.id, { status: nextStatus });
      if (!updatedTask) {
        Alert.alert('Status belum berubah', 'Tugas tidak ditemukan atau sudah dihapus.');
      }
    } catch (error) {
      Alert.alert('Status belum berubah', getTaskErrorMessage(error));
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <Card style={{ marginBottom: 11, padding: 16 }}>
      <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: .78 }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text numberOfLines={1} style={{ color: C.text, fontWeight: '800', fontSize: 15 }}>
              {task.title}
            </Text>
            {!compact && task.description ? (
              <Text numberOfLines={1} style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 5 }}>
                {task.description}
              </Text>
            ) : null}
            {caption ? (
              <Text numberOfLines={1} style={{ color: C.muted, fontSize: 11, marginTop: 5 }}>
                {caption}
              </Text>
            ) : null}
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 9 }}>
              {task.category ? (
                <>
                  <Ionicons name="folder-outline" size={13} color={C.primary} />
                  <Text style={{ color: C.muted, fontSize: 11, fontWeight: '600', marginLeft: 5 }}>
                    {task.category}
                  </Text>
                  {!compact ? <Text style={{ color: C.border, marginHorizontal: 7 }}>·</Text> : null}
                </>
              ) : null}
              {!compact ? (
                <>
                  <Ionicons name="calendar-outline" size={13} color={C.muted} />
                  <Text style={{ color: C.muted, fontSize: 11, marginLeft: 5 }}>
                    {task.deadline}
                  </Text>
                </>
              ) : null}
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={C.muted} style={{ marginTop: 2 }} />
        </View>
      </Pressable>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 13 }}>
        {onStatusChange && nextStatus ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Ubah status ${task.title} dari ${task.status} menjadi ${nextStatus}`}
            disabled={updatingStatus}
            onPress={advanceStatus}
            style={({ pressed }) => pressed && !updatingStatus && { opacity: .76 }}
          >
            {updatingStatus ? (
              <View style={{ minHeight: 27, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10 }}>
                <ActivityIndicator size="small" color={C.primary} />
                <Text style={{ color: C.muted, fontSize: 10, fontWeight: '700' }}>
                  Menyimpan status
                </Text>
              </View>
            ) : <StatusBadge value={task.status} />}
          </Pressable>
        ) : <StatusBadge value={task.status} />}
        <StatusBadge value={task.priority} priority />
      </View>
    </Card>
  );
}
