import React from 'react';
import {StyleProp, StyleSheet, Text, TextStyle, View} from 'react-native';
import {colors, titleFont} from '../theme';
import {useResponsiveLayout} from '../hooks/useResponsiveLayout';

export function Eyebrow({
  children,
  color = colors.red,
}: {
  children: React.ReactNode;
  color?: string;
}) {
  const layout = useResponsiveLayout();

  return (
    <Text style={[styles.eyebrow, layout.tiny && styles.eyebrowTiny, {color}]}>
      {children}
    </Text>
  );
}

export function Title({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const layout = useResponsiveLayout();

  return (
    <Text
      adjustsFontSizeToFit
      minimumFontScale={0.82}
      numberOfLines={2}
      style={[
        styles.title,
        layout.short && styles.titleShort,
        layout.tiny && styles.titleTiny,
        style,
      ]}>
      {children}
    </Text>
  );
}

export function BodyText({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}) {
  const layout = useResponsiveLayout();

  return (
    <Text style={[styles.body, layout.tiny && styles.bodyTiny, style]}>
      {children}
    </Text>
  );
}

export function HeaderBlock({
  eyebrow,
  title,
  subtitle,
  color,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  color?: string;
}) {
  return (
    <View style={styles.header}>
      <Eyebrow color={color}>{eyebrow}</Eyebrow>
      <Title>{title}</Title>
      {subtitle ? (
        <BodyText style={styles.subtitle}>{subtitle}</BodyText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 16,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2.4,
    textTransform: 'uppercase',
    marginBottom: 7,
  },
  eyebrowTiny: {
    fontSize: 10,
  },
  title: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
  },
  titleShort: {
    fontSize: 26,
    lineHeight: 32,
  },
  titleTiny: {
    fontSize: 24,
    lineHeight: 29,
  },
  body: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 23,
    fontWeight: '600',
  },
  bodyTiny: {
    fontSize: 13,
    lineHeight: 20,
  },
  subtitle: {
    marginTop: 4,
  },
});
