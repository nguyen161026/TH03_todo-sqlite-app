import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Platform,
} from 'react-native';
import {
  initDatabase,
  getTodos,
  addTodo,
  updateTodo,
  toggleTodoCompleted,
  deleteTodo,
} from '../db/todoDb';
import TodoItemCard from '../components/TodoItemCard';
import TodoFormModal from '../components/TodoFormModal';

const FILTERS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'active', label: 'Đang làm' },
  { key: 'completed', label: 'Hoàn thành' },
];

export default function TodoScreen() {
  const [todos, setTodos] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [bannerError, setBannerError] = useState('');
  const [dbReady, setDbReady] = useState(false);

  const reloadTodos = useCallback(
    async (customQuery = searchQuery, customFilter = filter) => {
      try {
        const rows = await getTodos(customQuery, customFilter);
        setTodos(Array.isArray(rows) ? rows : []);
        setBannerError('');
      } catch (err) {
        console.error('SQLite read error:', err);
        setBannerError('Không thể đọc dữ liệu SQLite cục bộ.');
      }
    },
    [searchQuery, filter]
  );

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await initDatabase();
        if (!active) return;
        setDbReady(true);
        const rows = await getTodos('', 'all');
        if (active) {
          setTodos(Array.isArray(rows) ? rows : []);
          setBannerError('');
        }
      } catch (err) {
        console.error('SQLite init error:', err);
        if (active) setBannerError('Không thể khởi tạo SQLite.');
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (dbReady) {
      reloadTodos(searchQuery, filter);
    }
  }, [dbReady, searchQuery, filter, reloadTodos]);

  const showNotice = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(message);
    } else {
      Alert.alert(title, message);
    }
  };

  const handleSubmitForm = async (payload) => {
    try {
      if (payload.id) {
        await updateTodo(payload.id, payload);
      } else {
        await addTodo(payload);
      }
      setSearchQuery('');
      setFilter('all');
      setModalVisible(false);
      setEditingTodo(null);
      await reloadTodos('', 'all');
    } catch (err) {
      console.error('SQLite save error:', err);
      if (err?.message === 'DUPLICATE_TITLE') {
        throw new Error(
          'Công việc này đã tồn tại trong SQLite (không cho phép trùng tên).'
        );
      }
      throw new Error(err?.message || 'Không thể lưu công việc.');
    }
  };

  const handleToggle = async (item) => {
    try {
      await toggleTodoCompleted(item.id, item.completed);
      await reloadTodos();
    } catch (err) {
      console.error('SQLite toggle error:', err);
      showNotice('Lỗi SQLite', 'Không thể cập nhật trạng thái công việc.');
    }
  };

  const handleDelete = (item) => {
    const confirmDelete = async () => {
      try {
        await deleteTodo(item.id);
        await reloadTodos();
      } catch (err) {
        console.error('SQLite delete error:', err);
        showNotice('Lỗi SQLite', 'Không thể xóa công việc.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm(`Xóa công việc "${item.title}"?`)) {
        confirmDelete();
      }
      return;
    }

    Alert.alert('Xác nhận xóa', `Xóa công việc "${item.title}"?`, [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: confirmDelete },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topControls}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm kiếm công việc hoặc ghi chú..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />

        <View style={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = f.key === filter;
            return (
              <TouchableOpacity
                key={f.key}
                style={[styles.filterChip, active && styles.filterActive]}
                onPress={() => setFilter(f.key)}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {!!bannerError && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{bannerError}</Text>
        </View>
      )}

      <FlatList
        data={todos}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <Text style={styles.countText}>
            SQLite cục bộ (Offline) • {todos.length} công việc
          </Text>
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Chưa có công việc nào. Bấm "+ Thêm công việc" để lưu vào SQLite.
          </Text>
        }
        renderItem={({ item }) => (
          <TodoItemCard
            item={item}
            onToggle={() => handleToggle(item)}
            onEdit={() => {
              setEditingTodo(item);
              setModalVisible(true);
            }}
            onDelete={() => handleDelete(item)}
          />
        )}
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => {
            setEditingTodo(null);
            setModalVisible(true);
          }}
        >
          <Text style={styles.addBtnText}>+ Thêm công việc</Text>
        </TouchableOpacity>
      </View>

      <TodoFormModal
        visible={modalVisible}
        initialTodo={editingTodo}
        onClose={() => {
          setModalVisible(false);
          setEditingTodo(null);
        }}
        onSubmit={handleSubmitForm}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  topControls: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    backgroundColor: '#F9FAFB',
    marginBottom: 10,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  filterActive: {
    backgroundColor: '#1D4ED8',
  },
  filterText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  errorBanner: {
    margin: 12,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  errorText: {
    color: '#991B1B',
    fontWeight: '600',
  },
  listContent: {
    padding: 14,
    paddingBottom: 24,
  },
  countText: {
    fontSize: 13,
    color: '#4B5563',
    marginBottom: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6B7280',
    marginTop: 40,
    fontSize: 15,
  },
  bottomBar: {
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  addBtn: {
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});