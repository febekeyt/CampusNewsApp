import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const UsersList = ({ users: initialUsers = [], onRefresh }) => {
  const [users, setUsers] = useState(initialUsers);
  const [loading, setLoading] = useState(initialUsers.length === 0);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setUsers(initialUsers);
    setLoading(false);
  }, [initialUsers]);

  const handleRefresh = async () => {
    if (onRefresh) {
      setRefreshing(true);
      await onRefresh();
      setRefreshing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const renderUser = ({ item: user }) => (
    <View key={user.id} style={styles.userCard}>
      <View style={styles.userAvatar}>
        <Text style={styles.avatarText}>
          {user.name?.charAt(0).toUpperCase()}
        </Text>
      </View>

      <View style={styles.userInfo}>
        <Text style={styles.userName}>{user.name}</Text>
        <Text style={styles.userEmail}>{user.email}</Text>
        <Text style={styles.userDate}>
          Joined {formatDate(user.createdAt)}
        </Text>
      </View>

      <View
        style={[
          styles.roleBadge,
          user.role === 'admin' ? styles.adminBadge : styles.userBadge,
        ]}
      >
        <Text style={styles.roleText}>
          {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
        <Text style={styles.loadingText}>Loading users...</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={users}
      keyExtractor={(item) => item.id.toString()}
      renderItem={renderUser}
      contentContainerStyle={{ padding: 16 }}
      ListHeaderComponent={<Text style={styles.sectionTitle}>Registered Users</Text>}
      ListEmptyComponent={
        <View style={styles.emptyState}>
          <Ionicons name="people-outline" size={48} color="#9CA3AF" />
          <Text style={styles.emptyStateText}>No users found</Text>
        </View>
      }
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
      }
    />
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#6B7280' },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#1F2937', marginBottom: 16 },
  usersList: { gap: 12 },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 12,
  },
  userAvatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#6366F1', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  avatarText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  userInfo: { flex: 1 },
  userName: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', marginBottom: 2 },
  userEmail: { fontSize: 14, color: '#6B7280', marginBottom: 2 },
  userDate: { fontSize: 12, color: '#9CA3AF' },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  adminBadge: { backgroundColor: '#EF4444' },
  userBadge: { backgroundColor: '#10B981' },
  roleText: { color: '#fff', fontSize: 10, fontWeight: '500' },
  emptyState: { alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyStateText: { fontSize: 16, color: '#6B7280', marginTop: 12 },
});

export default UsersList;
