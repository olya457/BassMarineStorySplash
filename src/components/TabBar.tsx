import React from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {colors, TAB_BAR_BOTTOM_GAP, TAB_BAR_HEIGHT} from '../theme';
import {TabKey} from '../types';
import {useResponsiveLayout} from '../hooks/useResponsiveLayout';

type TabItem = {
  key: TabKey;
  label: string;
  icon: string;
};

const tabs: TabItem[] = [
  {key: 'history', label: 'History', icon: '📖'},
  {key: 'map', label: 'Map', icon: '🌐'},
  {key: 'quiz', label: 'Quiz', icon: '❔'},
  {key: 'game', label: 'Game', icon: '🎮'},
  {key: 'saved', label: 'Saved', icon: '🔖'},
  {key: 'collect', label: 'Collect', icon: '⭐'},
];

export function TabBar({
  activeTab,
  onChange,
}: {
  activeTab: TabKey;
  onChange: (tab: TabKey) => void;
}) {
  const layout = useResponsiveLayout();
  const compact = layout.narrow || layout.short;

  return (
    <View
      style={[styles.wrap, layout.narrow && styles.wrapNarrow]}
      pointerEvents="box-none">
      <View
        style={[
          styles.bar,
          compact && styles.barCompact,
          layout.tiny && styles.barTiny,
        ]}>
        {tabs.map(tab => {
          const active = tab.key === activeTab;

          return (
            <Pressable
              key={tab.key}
              onPress={() => onChange(tab.key)}
              style={styles.item}>
              <View
                style={[
                  styles.iconWrap,
                  compact && styles.iconWrapCompact,
                  active && styles.iconWrapActive,
                ]}>
                <Text style={[styles.icon, compact && styles.iconCompact]}>
                  {tab.icon}
                </Text>
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.72}
                style={[
                  styles.label,
                  layout.tiny && styles.labelTiny,
                  active && styles.labelActive,
                ]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: TAB_BAR_BOTTOM_GAP,
  },
  wrapNarrow: {
    left: 10,
    right: 10,
  },
  bar: {
    height: TAB_BAR_HEIGHT,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: 'rgba(4, 9, 18, 0.94)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 20,
    shadowOffset: {width: 0, height: 12},
    elevation: 12,
  },
  barCompact: {
    height: 66,
    borderRadius: 21,
  },
  barTiny: {
    paddingHorizontal: 4,
  },
  item: {
    width: '16.66%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  iconWrapCompact: {
    width: 30,
    height: 30,
    borderRadius: 15,
  },
  iconWrapActive: {
    backgroundColor: 'rgba(45, 116, 255, 0.2)',
    borderColor: colors.blue,
  },
  icon: {
    fontSize: 18,
    includeFontPadding: false,
  },
  iconCompact: {
    fontSize: 16,
  },
  label: {
    color: '#41557a',
    fontSize: 10,
    fontWeight: '800',
  },
  labelTiny: {
    fontSize: 9,
  },
  labelActive: {
    color: colors.blue,
  },
});
