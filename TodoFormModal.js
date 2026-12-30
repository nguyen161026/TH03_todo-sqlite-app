import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';

const PRIORITIES = [
  { key: 'low', label: 'Thấp' },
  { key: 'normal', label: 'Bình thường' },
  { key: 'high', label: 'Cao' },
];

const withTimeout = (promise, ms = 5000) =>
  Promise.race([
    Promise.resolve(promise),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error('SQLite phản hồi quá lâu (timeout).')), ms)
    ),
  ]);

export default function TodoFormModal({ visible, initialTodo, onClose, onSubmit }) {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState('normal');
  const [errorText, setErrorText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setTitle(initialTodo?.title || '');
      setNotes(initialTodo?.notes || '');
      setPriority(initialTodo?.priority || 'normal');
      setErrorText('');
      setSaving(false);
    }
  }, [visible, initialTodo]);

  const handleSave = async () => {
    if (saving) return;

    if (!title.trim()) {
      setErrorText('Vui lòng nhập tên công việc.');
      return;
    }

    if (typeof onSubmit !== 'function') {
      setErrorText('Chưa kết nối hàm lưu dữ liệu (onSubmit).');
      return;
    }

    try {
      setSaving(true);
      setErrorText('');
      await withTimeout(
        onSubmit({
          id: initialTodo?.id,
          title: title.trim(),
          notes: notes.trim(),
          priority,
        }),
        5000
      );
    } catch (err) {
      setErrorText(err?.message || 'Không thể lưu công việc.');
    } finally {
      setSaving(false);
    }
  };

  const Wrapper = Platform.OS === 'web' ? View : KeyboardAvoidingView;
  const wrapperProps =
    Platform.OS === 'ios'
      ? { behavior: 'padding', style: styles.backdrop }
      : { style: styles.backdrop };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Wrapper {...wrapperProps}>
        <View style={styles.sheet}>
          <Text style={styles.heading}>
            {initialTodo ? 'Sửa công việc' : 'Thêm công việc mới'}
          </Text>

          <Text style={styles.label}>Tên công việc *</Text>
          <TextInput
            style={styles.input}
            placeholder="Ví dụ: Nộp báo cáo TH03"
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (errorText) setErrorText('');
            }}
          />

          <Text style={styles.label}>Ghi chú</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Chi tiết công việc..."
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />

          <Text style={styles.label}>Mức ưu tiên</Text>
          <View style={styles.priorityRow}>
            {PRIORITIES.map((p) => {
              const active = p.key === priority;
              return (
                <TouchableOpacity
                  key={p.key}
                  style={[styles.priorityChip, active && styles.priorityActive]}
                  onPress={() => setPriority(p.key)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.priorityText, active && styles.priorityTextActive]}>
                    {p.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {!!errorText && <Text style={styles.error}>{errorText}</Text>}

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onClose}
              disabled={saving}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelText}>Hủy</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.8}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.saveText}>
                  {initialTodo ? 'Lưu thay đổi' : 'Thêm vào SQLite'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Wrapper>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    zIndex: 10,
  },
  heading: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    backgroundColor: '#F9FAFB',
    marginBottom: 12,
  },
  textArea: {
    height: 90,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  priorityChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  priorityActive: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  priorityText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  priorityTextActive: {
    color: '#FFFFFF',
  },
  error: {
    color: '#DC2626',
    fontSize: 13,
    marginBottom: 10,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  cancelText: {
    fontWeight: '600',
    color: '#374151',
  },
  saveBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 10,
    backgroundColor: '#2563EB',
    alignItems: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  saveText: {
    fontWeight: '700',
    color: '#FFFFFF',
  },
});