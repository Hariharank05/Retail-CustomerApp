import React, { useRef } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS, RADIUS, SPACING } from '@/src/utils/theme';

interface CategoryTabsProps {
  categories: { id: string; name: string; icon?: string }[];
  activeCategory: string;
  onSelectCategory: (name: string) => void;
}

export default function CategoryTabs({ categories, activeCategory, onSelectCategory }: CategoryTabsProps) {
  const scrollRef = useRef<ScrollView>(null);

  const allTabs = [{ id: '0', name: 'All', icon: 'apps' }, ...categories];

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {allTabs.map(tab => {
          const isActive = tab.name === activeCategory;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, isActive && styles.tabActive]}
              onPress={() => onSelectCategory(tab.name)}
              activeOpacity={0.8}
            >
              <Icon
                name={(tab.icon || 'tag') as any}
                size={14}
                color={isActive ? '#FFF' : COLORS.text.secondary}
              />
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: SPACING.md,
  },
  scrollContent: {
    paddingHorizontal: SPACING.base,
    gap: 8,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: '#F0F0F0',
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text.secondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
});
