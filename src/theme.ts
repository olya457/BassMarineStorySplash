import {Platform, StatusBar} from 'react-native';

export const colors = {
  bg: '#355eafff',
  bgSoft: '#071121',
  panel: '#0b1728',
  panelStrong: '#102039',
  border: '#16428a',
  borderSoft: '#152844',
  text: '#f7f7fb',
  muted: '#e8eaeeff',
  mutedStrong: '#f3f4f6ff',
  blue: '#2d74ff',
  blueDark: '#1457d7',
  red: '#ff341f',
  yellow: '#ffdd18',
  orange: '#ff8a00',
  green: '#35d174',
  darkOverlay: 'rgba(5, 10, 20, 0.54)',
};

export const titleFont = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: undefined,
});

export const TAB_BAR_HEIGHT = 74;
export const TAB_BAR_BOTTOM_GAP = Platform.OS === 'ios' ? 20 : 30;
export const SCREEN_HORIZONTAL = 18;
export const ANDROID_EDGE = 30;

export const screenTopPadding =
  Platform.OS === 'android'
    ? Math.max(ANDROID_EDGE, StatusBar.currentHeight ?? ANDROID_EDGE)
    : 18;

export const contentBottomPadding =
  TAB_BAR_HEIGHT + TAB_BAR_BOTTOM_GAP + 24;
