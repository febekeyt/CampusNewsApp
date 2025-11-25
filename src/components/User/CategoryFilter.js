// src/components/User/CategoryFilter.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const CategoryFilter = ({ selectedCategory, onSelectCategory }) => {
  const categories = [
    { id: 'all', name: 'All News', icon: 'megaphone', color: '#8B5CF6' },
    { id: 'events', name: 'Events', icon: 'calendar', color: '#EC4899' },
    { id: 'academics', name: 'Academics', icon: 'book', color: '#3B82F6' },
    { id: 'sports', name: 'Sports', icon: 'trophy', color: '#10B981' }
  ];

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {categories.map(category => {
          const isActive = selectedCategory === category.id;
          return (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                isActive && { backgroundColor: category.color }
              ]}
              onPress={() => onSelectCategory(category.id)}
            >
              <Ionicons
                name={category.icon}
                size={18}
                color={isActive ? '#fff' : '#6B7280'}
              />
              <Text
                style={[
                  styles.categoryText,
                  isActive && styles.categoryTextActive
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    gap: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  categoryTextActive: {
    color: '#fff',
  },
});

export default CategoryFilter;