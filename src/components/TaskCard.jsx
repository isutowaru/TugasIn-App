import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, priorityColors } from '../constants/theme';
import { Card } from './UI';

const statusColor = { 'To Do': C.warning, 'In Progress': C.primary, Completed: C.success };
export function StatusBadge({ value, priority = false }) {
  const color = (priority ? priorityColors : statusColor)[value] || C.muted;
  const icon = priority ? 'flag' : value === 'Completed' ? 'checkmark-circle' : value === 'In Progress' ? 'time' : 'ellipse-outline';
  return (
    <View
      style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: `${color}18`, paddingHorizontal: 9, paddingVertical: 6, borderRadius: 20 }}
      accessibilityRole="text"
      accessibilityLabel={priority ? `Prioritas ${value}` : `Status ${value}`}
    >
      <Ionicons name={icon} size={12} color={color} />
      <Text style={{ color: C.text, fontSize: 10, fontWeight: '800' }}>{priority ? `${value} priority` : value}</Text>
    </View>
  );
}

export default function TaskCard({ task, onPress, compact = false }) {
  const label = `${task.title}, kategori ${task.category}, status ${task.status}, prioritas ${task.priority}`;
  return (
    <Card
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityHint="Buka detail tugas"
      style={{ marginBottom: 11, padding: 16 }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={{ color: C.text, fontWeight: '800', fontSize: 15, flexShrink: 1 }}>{task.title}</Text>
          {!compact && task.description ? <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 5 }}>{task.description}</Text> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 9 }}>
            <Ionicons name="folder-outline" size={13} color={C.primary} />
            <Text style={{ color: C.muted, fontSize: 11, fontWeight: '600', marginLeft: 5 }}>{task.category}</Text>
            {!compact ? (
              <>
                <Text style={{ color: C.border, marginHorizontal: 7 }}>·</Text>
                <Ionicons name="calendar-outline" size={13} color={C.muted} />
                <Text style={{ color: C.muted, fontSize: 11, marginLeft: 5 }}>{task.deadline}</Text>
              </>
            ) : null}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={18} color={C.muted} style={{ marginTop: 2 }} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 13 }}>
        <StatusBadge value={task.status} />
        <StatusBadge value={task.priority} priority />
      </View>
    </Card>
  );
}
