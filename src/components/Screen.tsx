import React from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {
  colors,
  contentBottomPadding,
  screenTopPadding,
  SCREEN_HORIZONTAL,
} from '../theme';
import {useResponsiveLayout} from '../hooks/useResponsiveLayout';

type ScreenProps = {
  children: React.ReactNode;
  scroll?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

export function Screen({
  children,
  scroll = true,
  style,
  contentStyle,
}: ScreenProps) {
  const layout = useResponsiveLayout();
  const topPadding =
    Platform.OS === 'android'
      ? screenTopPadding
      : layout.tiny
      ? 10
      : layout.short
      ? 14
      : screenTopPadding;
  const horizontalPadding = layout.narrow
    ? layout.horizontal
    : SCREEN_HORIZONTAL;

  const content = (
    <View
      style={[
        styles.content,
        {
          paddingTop: topPadding,
          paddingHorizontal: horizontalPadding,
        },
        !scroll && styles.flex,
        contentStyle,
      ]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, style]}>
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  content: {
    paddingBottom: contentBottomPadding,
  },
});
