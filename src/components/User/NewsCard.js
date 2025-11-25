// src/components/User/NewsCard.js
import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const NewsCard = ({ newsItem, onReadMore }) => {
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

  return (
    <TouchableOpacity style={styles.card} onPress={onReadMore}>
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: newsItem.image || 'https://via.placeholder.com/400x200' }}
          style={styles.image}
        />
        {newsItem.urgent === 1 && (
          <View style={styles.urgentBadge}>
            <Ionicons name="alert-circle" size={14} color="#fff" />
            <Text style={styles.urgentText}>Urgent</Text>
          </View>
        )}
        <View style={[styles.categoryBadge, { backgroundColor: `${getCategoryColor(newsItem.category)}dd` }]}>
          <Ionicons name={getCategoryIcon(newsItem.category)} size={14} color="#fff" />
          <Text style={styles.categoryText}>
            {newsItem.category ? newsItem.category.charAt(0).toUpperCase() + newsItem.category.slice(1) : 'General'}
          </Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.meta}>
          <Ionicons name="time-outline" size={14} color="#9CA3AF" />
          <Text style={styles.date}>
            {newsItem.created_at ? new Date(newsItem.created_at).toLocaleDateString() : 'No date'}
          </Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {newsItem.title || 'No title'}
        </Text>
        <Text style={styles.excerpt} numberOfLines={3}>
          {newsItem.content || 'No content available'}
        </Text>
        <TouchableOpacity style={styles.readMore} onPress={onReadMore}>
          <Text style={styles.readMoreText}>Read More</Text>
          <Ionicons name="arrow-forward" size={14} color="#6366F1" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  imageContainer: {
    position: 'relative',
    height: 200,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  urgentBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  urgentText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  categoryBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  categoryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  content: {
    padding: 16,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  date: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  excerpt: {
    fontSize: 14,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 12,
  },
  readMore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6366F1',
  },
});

export default NewsCard;