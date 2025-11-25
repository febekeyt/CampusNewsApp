// src/components/User/UserDashboard.js
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
  FlatList,
  Modal,
  Alert,
  ScrollView,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getAllNews, getNewsByCategory, getUrgentNews } from '../../database/database';
import NewsCard from './NewsCard';
import CategoryFilter from './CategoryFilter';

const UserDashboard = ({ user, onLogout }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [news, setNews] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [urgentNews, setUrgentNews] = useState([]);
  const [selectedNews, setSelectedNews] = useState(null);

  const loadNews = useCallback(async () => {
    try {
      let newsData;
      if (selectedCategory === 'all') {
        newsData = await getAllNews();
      } else {
        newsData = await getNewsByCategory(selectedCategory);
      }
      setNews(newsData);
      
      const urgentData = await getUrgentNews();
      setUrgentNews(urgentData);
    } catch (error) {
      console.error('Error loading news:', error);
    }
  }, [selectedCategory]);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadNews();
    setRefreshing(false);
  }, [loadNews]);

  const handleNotificationPress = () => {
    if (urgentCount > 0) {
      setShowNotifications(true);
    } else {
      Alert.alert('No Urgent News', 'There are no urgent notifications at the moment.');
    }
  };

  const handleNotificationClose = () => {
    setShowNotifications(false);
  };

  const handleUrgentNewsPress = (newsItem) => {
    setShowNotifications(false);
    setSelectedNews(newsItem);
  };

  const handleReadMore = (newsItem) => {
    setSelectedNews(newsItem);
  };

  const handleCloseNewsDetail = () => {
    setSelectedNews(null);
  };

  const filteredNews = news.filter(item =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const urgentCount = urgentNews.length;

  // Helper functions for category colors and icons
  const getCategoryColor = (category) => {
    const colors = {
      events: '#EC4899',
      academics: '#3B82F6',
      sports: '#10B981'
    };
    return colors[category] || '#6B7280';
  };

  const getCategoryIcon = (category) => {
    const icons = {
      events: 'calendar',
      academics: 'book',
      sports: 'trophy'
    };
    return icons[category] || 'megaphone';
  };

  const NotificationItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.notificationItem}
      onPress={() => handleUrgentNewsPress(item)}
    >
      <View style={styles.notificationIcon}>
        <Ionicons name="warning" size={20} color="#EF4444" />
      </View>
      <View style={styles.notificationContent}>
        <Text style={styles.notificationTitle}>{item.title || 'No Title'}</Text>
        <Text style={styles.notificationPreview} numberOfLines={2}>
          {item.content || 'No content available'}
        </Text>
        <Text style={styles.notificationTime}>
          {item.created_at ? new Date(item.created_at).toLocaleDateString() : 'No date'}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
    </TouchableOpacity>
  );

  // COMPLETELY FIXED News Detail Content Component
  const NewsDetailContent = ({ newsItem }) => {
    if (!newsItem) {
      return (
        <View style={styles.newsDetailContent}>
          <Text>No news item selected</Text>
        </View>
      );
    }

    // Extract data with safe fallbacks
    const safeNewsItem = {
      image: newsItem.image || 'https://via.placeholder.com/400x200',
      category: newsItem.category || 'general',
      urgent: newsItem.urgent || 0,
      title: newsItem.title || 'No Title',
      created_at: newsItem.created_at || '',
      author: newsItem.author || 'Unknown',
      content: newsItem.content || 'No content available'
    };

    // Get category info safely
    const categoryColor = getCategoryColor(safeNewsItem.category);
    const categoryIcon = getCategoryIcon(safeNewsItem.category);
    
    // Format date safely
    const formatDate = (dateString) => {
      if (!dateString) return 'No date';
      try {
        return new Date(dateString).toLocaleDateString();
      } catch (error) {
        return 'Invalid date';
      }
    };

    // Format category name safely
    const formatCategory = (category) => {
      if (!category) return 'General';
      return category.charAt(0).toUpperCase() + category.slice(1);
    };

    return (
      <ScrollView style={styles.newsDetailContent}>
        {/* Image */}
        <Image
          source={{ uri: safeNewsItem.image }}
          style={styles.newsDetailImage}
        />
        
        {/* Badges */}
        <View style={styles.newsDetailBadges}>
          <View style={[styles.categoryBadgeDetail, { backgroundColor: categoryColor + '20' }]}>
            <Ionicons name={categoryIcon} size={16} color={categoryColor} />
            <Text style={[styles.categoryTextDetail, { color: categoryColor }]}>
              {formatCategory(safeNewsItem.category)}
            </Text>
          </View>
          {safeNewsItem.urgent === 1 && (
            <View style={styles.urgentBadgeDetail}>
              <Ionicons name="alert-circle" size={16} color="#EF4444" />
              <Text style={styles.urgentTextDetail}>Urgent</Text>
            </View>
          )}
        </View>

        {/* Title */}
        <Text style={styles.newsDetailMainTitle}>
          {safeNewsItem.title}
        </Text>

        {/* Meta Info */}
        <View style={styles.newsDetailMeta}>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={16} color="#9CA3AF" />
            <Text style={styles.metaText}>
              {formatDate(safeNewsItem.created_at)}
            </Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="person-outline" size={16} color="#9CA3AF" />
            <Text style={styles.metaText}>
              By {safeNewsItem.author}
            </Text>
          </View>
        </View>

        {/* Full Content */}
        <Text style={styles.newsDetailFullContent}>
          {safeNewsItem.content}
        </Text>
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIcon}>
              <Ionicons name="megaphone" size={28} color="#fff" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Campus News</Text>
              <Text style={styles.headerSubtitle}>Welcome, {user.name || 'User'}</Text>
            </View>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.headerButton}
              onPress={() => setShowSearch(!showSearch)}
            >
              <Ionicons name="search" size={20} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.headerButton}
              onPress={handleNotificationPress}
            >
              <Ionicons name="notifications" size={20} color="#fff" />
              {urgentCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{urgentCount}</Text>
                </View>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton} onPress={onLogout}>
              <Ionicons name="log-out-outline" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {showSearch && (
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#A78BFA" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search news, events, announcements..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        )}
      </View>

      {/* Category Filter */}
      <CategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* News List */}
      <FlatList
        data={filteredNews}
        renderItem={({ item }) => (
          <NewsCard 
            newsItem={item} 
            onReadMore={() => handleReadMore(item)}
          />
        )}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        contentContainerStyle={styles.newsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="search" size={60} color="#D1D5DB" />
            <Text style={styles.emptyText}>No news found</Text>
          </View>
        }
      />

      {/* Notifications Modal */}
      <Modal
        visible={showNotifications}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleNotificationClose}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              Urgent Notifications ({urgentCount})
            </Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={handleNotificationClose}
            >
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
          </View>

          <FlatList
            data={urgentNews}
            renderItem={({ item }) => <NotificationItem item={item} />}
            keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
            contentContainerStyle={styles.notificationsList}
            ListEmptyComponent={
              <View style={styles.emptyNotifications}>
                <Ionicons name="notifications-off" size={60} color="#D1D5DB" />
                <Text style={styles.emptyNotificationsText}>
                  No urgent notifications
                </Text>
              </View>
            }
          />
        </View>
      </Modal>

      {/* News Detail Modal */}
      <Modal
        visible={!!selectedNews}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={handleCloseNewsDetail}
      >
        <View style={styles.newsDetailContainer}>
          {/* Header */}
          <View style={styles.newsDetailHeader}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={handleCloseNewsDetail}
            >
              <Ionicons name="arrow-back" size={24} color="#374151" />
            </TouchableOpacity>
            <Text style={styles.newsDetailTitle}>News Detail</Text>
            <View style={{ width: 40 }} /> {/* Spacer for alignment */}
          </View>

          {/* Content */}
          <NewsDetailContent newsItem={selectedNews} />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    backgroundColor: '#6366F1',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#C7D2FE',
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    marginTop: 16,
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
    padding: 16,
    gap: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 16,
  },
  // Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 60,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  closeButton: {
    padding: 4,
  },
  notificationsList: {
    padding: 16,
  },
  notificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#EF4444',
  },
  notificationIcon: {
    marginRight: 12,
  },
  notificationContent: {
    flex: 1,
  },
  notificationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  notificationPreview: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  notificationTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  emptyNotifications: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyNotificationsText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 16,
  },
  // News Detail Modal Styles
  newsDetailContainer: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 60,
  },
  newsDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 4,
  },
  newsDetailTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  newsDetailContent: {
    flex: 1,
  },
  newsDetailImage: {
    width: '100%',
    height: 250,
    resizeMode: 'cover',
  },
  newsDetailBadges: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  categoryBadgeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  categoryTextDetail: {
    fontSize: 12,
    fontWeight: '600',
  },
  urgentBadgeDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  urgentTextDetail: {
    color: '#EF4444',
    fontSize: 12,
    fontWeight: '600',
  },
  newsDetailMainTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  newsDetailMeta: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
    gap: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  newsDetailFullContent: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
});

export default UserDashboard;