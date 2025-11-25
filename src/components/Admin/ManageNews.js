// src/components/Admin/ManageNews.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  FlatList,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { createNews, updateNews, deleteNews } from '../../database/database';
import NewsModal from './NewsModal';

const ManageNews = ({ news, user, onRefresh }) => {
  const [showModal, setShowModal] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredNews = news.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreate = () => {
    setEditingNews(null);
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditingNews(item);
    setShowModal(true);
  };

  const handleDelete = (id) => {
    Alert.alert(
      'Delete News',
      'Are you sure you want to delete this news?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNews(id);
              await onRefresh();
              Alert.alert('Success', 'News deleted successfully');
            } catch (error) {
              Alert.alert('Error', 'Failed to delete news');
            }
          }
        }
      ]
    );
  };

  const handleSave = async (newsData) => {
    try {
      if (editingNews) {
        await updateNews(editingNews.id, newsData);
        Alert.alert('Success', 'News updated successfully');
      } else {
        await createNews({ ...newsData, author: user.name });
        Alert.alert('Success', 'News created successfully');
      }
      setShowModal(false);
      setEditingNews(null);
      await onRefresh();
    } catch (error) {
      Alert.alert('Error', 'Failed to save news');
    }
  };

  const renderNewsItem = ({ item }) => (
    <View style={styles.newsItem}>
      {/* Image Preview */}
      {item.image && (
        <Image
          source={{ uri: item.image }}
          style={styles.newsImage}
          resizeMode="cover"
        />
      )}
      
      <View style={styles.newsContent}>
        <Text style={styles.newsTitle}>{item.title}</Text>
        <Text style={styles.newsExcerpt} numberOfLines={2}>
          {item.content}
        </Text>
        <View style={styles.newsFooter}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
          <Text style={styles.newsDate}>{item.date}</Text>
          {item.urgent === 1 && (
            <View style={styles.urgentBadge}>
              <Text style={styles.urgentText}>Urgent</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.newsActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleEdit(item)}
        >
          <Ionicons name="pencil" size={18} color="#3B82F6" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDelete(item.id)}
        >
          <Ionicons name="trash" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Manage News</Text>
        <TouchableOpacity style={styles.createButton} onPress={handleCreate}>
          <Ionicons name="add-circle" size={20} color="#fff" />
          <Text style={styles.createButtonText}>Create News</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#9CA3AF" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search news..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* News List */}
      <FlatList
        data={filteredNews}
        renderItem={renderNewsItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.newsList}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No news found</Text>
        }
      />

      {/* Modal */}
      {showModal && (
        <NewsModal
          newsItem={editingNews}
          onClose={() => {
            setShowModal(false);
            setEditingNews(null);
          }}
          onSave={handleSave}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#6366F1',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111827',
  },
  newsList: {
    gap: 12,
  },
  newsItem: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  newsImage: {
    width: 80,
    height: '100%',
  },
  newsContent: {
    flex: 1,
    padding: 16,
    marginRight: 12,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  newsExcerpt: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
  },
  newsFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    color: '#6366F1',
    fontSize: 12,
    fontWeight: '600',
  },
  newsDate: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  urgentBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  urgentText: {
    color: '#DC2626',
    fontSize: 11,
    fontWeight: '600',
  },
  newsActions: {
    gap: 8,
    padding: 16,
    justifyContent: 'center',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#DBEAFE',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 16,
    marginTop: 40,
  },
});

export default ManageNews;