import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const PRIORITY_LABELS = {
  low: { text: 'Thấp', color: '#059669', bg: '#ECFDF5' },
  normal: { text: 'Bình thường', color: '#2563EB', bg: '#EFF6FF' },
  high: { text: 'Cao', color: '#DC2626', bg: '#FEF2F2' },
};

export default function TodoItemCard({ item, onToggle, onEdit, onDelete }) {
  const isDone = Boolean(item.completed);
  const p = PRIORITY_LABELS[item.priority] || PRIORITY_LABELS.normal;

  return (
    <View style={[styles.card, isDone && styles.cardDone]}>
      <TouchableOpacity style={styles.mainRow} onPress={onToggle} activeOpacity={0.75}>
        <View style={[styles.checkbox, isDone && styles.checkboxChecked]}>
          {isDone && <Text style={styles.checkmark}>✓</Text>}
        </View>

        <View style={styles.info}>
          <View style={styles.topRow}>
            <Text style={[styles.title, isDone && styles.titleDone]} numberOfLines={1}>
              {item.title}
            </Text>
            <View style={[styles.badge, { backgroundColor: p.bg }]}>
              <Text style={[styles.badgeText, { color: p.color }]}>{p.text}</Text>
            </View>
          </View>

          {!!item.notes && (
            <Text style={styles.notes} numberOfLines={2}>
              {item.notes}
            </Text>
          )}
          <Text style={styles.date}>Cập nhật: {item.updated_at}</Text>
        </View>
      </TouchableOpacity>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.editBtn} onPress={onEdit}>
          <Text style={styles.editText}>Sửa</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
          <Text style={styles.deleteText}>Xóa</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardDone: {
    opacity: 0.75,
    backgroundColor: '#F9FAFB',
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: '#2563EB',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  info: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  titleDone: {
    textDecorationLine: 'line-through',
    color: '#6B7280',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  notes: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 6,
  },
  date: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  editBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2563EB',
  },
  editText: {
    color: '#2563EB',
    fontWeight: '600',
    fontSize: 13,
  },
  deleteBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
  },
  deleteText: {
    color: '#DC2626',
    fontWeight: '600',
    fontSize: 13,
  },
});