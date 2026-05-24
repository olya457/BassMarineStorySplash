import React from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {AppButton} from '../../components/Buttons';
import {Screen} from '../../components/Screen';
import {BodyText, HeaderBlock} from '../../components/TextBits';
import {regions} from '../../data/regions';
import {images} from '../../assets/images';
import {colors, titleFont} from '../../theme';
import {useAppState} from '../../state/AppStateContext';
import {shareText} from '../../utils/share';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';

export function SavedFactsScreen({onGoToMap}: {onGoToMap: () => void}) {
  const layout = useResponsiveLayout();
  const {savedFacts, removeSavedFact} = useAppState();
  const facts = regions.filter(region => savedFacts.includes(region.id));

  return (
    <Screen>
      <HeaderBlock
        eyebrow="Library"
        title="Saved Facts"
        subtitle={`${facts.length} facts collected`}
        color={colors.yellow}
      />

      {facts.length === 0 ? (
        <View style={styles.empty}>
          <Image
            source={images.marcusInvite}
            style={[
              styles.emptyImage,
              layout.short && styles.emptyImageShort,
              layout.tiny && styles.emptyImageTiny,
            ]}
          />
          <View style={[styles.emptyCard, layout.tiny && styles.emptyCardTiny]}>
            <Text style={styles.emptyTitle}>No saved facts yet</Text>
            <BodyText style={styles.emptyText}>
              Explore the World Map and tap Save Fact to build your personal
              fishing knowledge library.
            </BodyText>
          </View>
          <AppButton
            label="Go to map"
            variant="warm"
            onPress={onGoToMap}
            style={styles.mapButton}
          />
        </View>
      ) : (
        <View style={styles.list}>
          {facts.map(region => (
            <View
              key={region.id}
              style={[styles.factCard, layout.tiny && styles.factCardTiny]}>
              <Pressable
                onPress={() => removeSavedFact(region.id)}
                style={styles.delete}>
                <Text style={styles.deleteText}>×</Text>
              </Pressable>

              <View style={styles.factHeader}>
                <View style={styles.factIcon}>
                  <Text style={styles.factEmoji}>{region.emoji}</Text>
                </View>
                <View style={styles.factTitleWrap}>
                  <Text style={styles.factTitle}>{region.name}</Text>
                  <Text style={styles.factContinent}>{region.continent}</Text>
                </View>
              </View>
              <BodyText
                style={[styles.factText, layout.tiny && styles.factTextTiny]}>
                {region.fact}
              </BodyText>
              <AppButton
                label="Share"
                icon="🔗"
                variant="ghost"
                onPress={() => shareText(region.name, region.fact)}
                style={styles.shareButton}
              />
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyImage: {
    width: '100%',
    height: 310,
    resizeMode: 'contain',
  },
  emptyImageShort: {
    height: 250,
  },
  emptyImageTiny: {
    height: 210,
  },
  emptyCard: {
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgSoft,
    paddingHorizontal: 24,
    paddingVertical: 28,
    alignItems: 'center',
  },
  emptyCardTiny: {
    borderRadius: 22,
    paddingHorizontal: 18,
    paddingVertical: 22,
  },
  emptyTitle: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 14,
  },
  mapButton: {
    marginTop: 28,
  },
  list: {
    gap: 14,
  },
  factCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 221, 24, 0.28)',
    backgroundColor: colors.panelStrong,
    padding: 16,
  },
  factCardTiny: {
    padding: 14,
  },
  delete: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 52, 31, 0.45)',
    backgroundColor: 'rgba(255, 52, 31, 0.12)',
    zIndex: 1,
  },
  deleteText: {
    color: colors.red,
    fontSize: 20,
    lineHeight: 21,
  },
  factHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingRight: 44,
  },
  factIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 221, 24, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 221, 24, 0.18)',
  },
  factEmoji: {
    fontSize: 21,
  },
  factTitleWrap: {
    flex: 1,
  },
  factTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  factContinent: {
    color: colors.yellow,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  factText: {
    marginTop: 18,
    color: colors.mutedStrong,
  },
  factTextTiny: {
    marginTop: 14,
  },
  shareButton: {
    alignSelf: 'flex-start',
    minHeight: 38,
    borderRadius: 19,
    marginTop: 14,
  },
});
