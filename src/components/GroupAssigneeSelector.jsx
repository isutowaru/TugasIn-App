import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../constants/theme';

export default function GroupAssigneeSelector({ group, selectedUid, onSelect }) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={{ color: C.text, fontSize: 13, fontWeight: '700', marginBottom: 9 }}>
        Tugaskan kepada
      </Text>
      {group.memberUids.map((uid, index) => {
        const selected = uid === selectedUid;
        const email = group.memberEmails[index] || 'Anggota';
        return (
          <Pressable
            key={uid}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            onPress={() => onSelect(uid)}
            style={{
              minHeight: 48,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingHorizontal: 12,
              marginBottom: 7,
              borderRadius: 13,
              borderWidth: 1,
              borderColor: selected ? C.primary : C.border,
              backgroundColor: selected ? C.pale : C.white,
            }}
          >
            <Ionicons
              name={selected ? 'radio-button-on' : 'radio-button-off'}
              size={19}
              color={selected ? C.primary : C.muted}
            />
            <Text style={{ flex: 1, color: C.text, fontSize: 13 }}>
              {email}{uid === group.ownerUid ? ' · Pembuat' : ''}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
