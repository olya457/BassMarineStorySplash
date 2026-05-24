import React, {useMemo, useState} from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {images} from '../assets/images';
import {AppButton} from '../components/Buttons';
import {ANDROID_EDGE, colors, screenTopPadding, titleFont} from '../theme';

const slides = [
  {
    eyebrow: 'A Message From Marcus',
    title: 'Welcome, Fellow Angler',
    body: 'I have spent 40 years on the water. Every fish has a story older than any of us. This app is my way of sharing those stories, the history, the myths, the incredible journeys.',
    image: images.marcusStand,
  },
  {
    eyebrow: 'Ancient Wisdom, Modern Discovery',
    title: 'Dive Into History',
    body: 'Explore rich historical articles about fish and fishing, from ancient Egyptian rivercraft to the traditions that still shape coastal life today.',
    image: images.marcusWave,
  },
  {
    eyebrow: '20 Regions, 20 Remarkable Stories',
    title: 'Explore the World Map',
    body: 'Tap glowing pins across the world map to unlock fishing facts from every corner of the globe. Save and share the ones that amaze you.',
    image: images.marcusBass,
  },
  {
    eyebrow: 'Quiz and Memory Adventures',
    title: 'Challenge Yourself',
    body: 'Test your fish knowledge with quick true or false rounds. Play the memory game, count flashing fish, and earn fish coins as rewards.',
    image: images.marcusReading,
  },
  {
    eyebrow: 'Your Journey Starts Now',
    title: 'Collect Wallpapers',
    body: 'Spend earned fish coins on ocean and fishing wallpapers. Unlock them, share them with friends, and keep building your knowledge library.',
    image: images.marcusInvite,
  },
];

export function OnboardingScreen({onDone}: {onDone: () => void}) {
  const [index, setIndex] = useState(0);
  const {height, width} = useWindowDimensions();
  const current = slides[index];
  const compact = height < 720;
  const tiny = height < 650 || width < 340;
  const imageHeight = useMemo(
    () =>
      Math.min(
        height * (tiny ? 0.28 : compact ? 0.34 : 0.42),
        width * (tiny ? 0.95 : 1.2),
        tiny ? 210 : compact ? 260 : 330,
      ),
    [compact, height, tiny, width],
  );

  const next = () => {
    if (index === slides.length - 1) {
      onDone();
      return;
    }

    setIndex(value => value + 1);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View
        style={[
          styles.container,
          compact && styles.containerCompact,
          tiny && styles.containerTiny,
        ]}>
        <View style={styles.topRow}>
          <Text style={styles.step}>
            Step {index + 1} of {slides.length}
          </Text>
          <Pressable onPress={onDone} style={styles.skip}>
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        </View>

        <View
          style={[styles.hero, tiny && styles.heroTiny, {height: imageHeight}]}>
          <Image source={current.image} style={styles.character} />
        </View>

        <View
          style={[
            styles.copyCard,
            compact && styles.copyCardCompact,
            tiny && styles.copyCardTiny,
          ]}>
          <Text style={[styles.eyebrow, tiny && styles.eyebrowTiny]}>
            {current.eyebrow}
          </Text>
          <Text
            numberOfLines={2}
            adjustsFontSizeToFit
            minimumFontScale={0.78}
            style={[styles.title, tiny && styles.titleTiny]}>
            {current.title}
          </Text>
          <Text
            adjustsFontSizeToFit
            minimumFontScale={0.78}
            style={[styles.body, tiny && styles.bodyTiny]}>
            {current.body}
          </Text>
        </View>

        <View style={[styles.dots, tiny && styles.dotsTiny]}>
          {slides.map((slide, dotIndex) => (
            <View
              key={slide.title}
              style={[styles.dot, dotIndex === index && styles.dotActive]}
            />
          ))}
        </View>

        <View style={[styles.actions, tiny && styles.actionsTiny]}>
          {index > 0 ? (
            <AppButton
              label="Back"
              onPress={() => setIndex(value => Math.max(0, value - 1))}
              variant="outline"
              style={styles.action}
            />
          ) : null}
          <AppButton
            label={index === slides.length - 1 ? "Let's Begin" : 'Continue'}
            icon={index === slides.length - 1 ? '🎣' : undefined}
            onPress={next}
            style={[styles.action, index === 0 && styles.fullAction]}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    flex: 1,
    paddingTop: screenTopPadding,
    paddingHorizontal: 24,
    paddingBottom: ANDROID_EDGE,
  },
  containerCompact: {
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  containerTiny: {
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  step: {
    color: '#304266',
    fontSize: 12,
    fontWeight: '900',
  },
  skip: {
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  skipText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  heroTiny: {
    marginTop: 0,
  },
  character: {
    height: '100%',
    width: '92%',
    resizeMode: 'contain',
  },
  copyCard: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgSoft,
    borderRadius: 28,
    paddingHorizontal: 24,
    paddingVertical: 30,
    minHeight: 224,
    justifyContent: 'center',
  },
  copyCardCompact: {
    paddingVertical: 20,
    minHeight: 190,
  },
  copyCardTiny: {
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: 164,
  },
  eyebrow: {
    color: colors.blue,
    textTransform: 'uppercase',
    letterSpacing: 3,
    fontSize: 11,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 14,
  },
  eyebrowTiny: {
    fontSize: 9,
    letterSpacing: 2,
    marginBottom: 8,
  },
  title: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 25,
    lineHeight: 30,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 14,
  },
  titleTiny: {
    fontSize: 21,
    lineHeight: 25,
    marginBottom: 8,
  },
  body: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 24,
    fontWeight: '700',
    textAlign: 'center',
  },
  bodyTiny: {
    fontSize: 12,
    lineHeight: 18,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    marginBottom: 20,
  },
  dotsTiny: {
    marginTop: 12,
    marginBottom: 12,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#162846',
  },
  dotActive: {
    width: 28,
    backgroundColor: colors.blue,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionsTiny: {
    gap: 8,
  },
  action: {
    flex: 1,
  },
  fullAction: {
    flex: 1,
  },
});
