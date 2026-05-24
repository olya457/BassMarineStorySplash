import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import {colors} from '../theme';
import {useResponsiveLayout} from '../hooks/useResponsiveLayout';

type AppButtonProps = {
  label: string;
  icon?: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'warm' | 'danger' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  label,
  icon,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
}: AppButtonProps) {
  const layout = useResponsiveLayout();

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({pressed}) => [
        styles.button,
        layout.tiny && styles.buttonTiny,
        styles[variant],
        (disabled || loading) && styles.disabled,
        pressed && !disabled ? styles.pressed : null,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <Text
          adjustsFontSizeToFit
          numberOfLines={1}
          minimumFontScale={0.72}
          style={[
            styles.label,
            layout.tiny && styles.labelTiny,
            variant === 'outline' || variant === 'ghost'
              ? styles.outlineLabel
              : null,
            variant === 'danger' ? styles.dangerLabel : null,
          ]}>
          {icon ? `${icon}  ` : ''}
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderWidth: 1,
  },
  buttonTiny: {
    minHeight: 46,
    paddingHorizontal: 14,
  },
  primary: {
    backgroundColor: colors.blueDark,
    borderColor: colors.blue,
    shadowColor: colors.blue,
    shadowOpacity: 0.24,
    shadowRadius: 18,
    shadowOffset: {width: 0, height: 10},
    elevation: 4,
  },
  warm: {
    backgroundColor: colors.orange,
    borderColor: colors.yellow,
    shadowColor: colors.orange,
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: {width: 0, height: 10},
    elevation: 4,
  },
  outline: {
    backgroundColor: colors.bgSoft,
    borderColor: colors.borderSoft,
  },
  danger: {
    backgroundColor: 'rgba(255, 52, 31, 0.14)',
    borderColor: colors.red,
  },
  ghost: {
    backgroundColor: 'rgba(45, 116, 255, 0.1)',
    borderColor: colors.border,
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    transform: [{scale: 0.98}],
  },
  label: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  labelTiny: {
    fontSize: 13,
  },
  outlineLabel: {
    color: colors.mutedStrong,
  },
  dangerLabel: {
    color: colors.red,
  },
});
