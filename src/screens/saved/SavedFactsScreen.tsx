import React from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {AppButton} from '../../components/Buttons';
import {Screen} from '../../components/Screen';
import {BodyText, HeaderBlock} from '../../components/TextBits';
import {regions} from '../../data/regions';
import {articles} from '../../data/articles';
import {images} from '../../assets/images';
import {colors, titleFont} from '../../theme';
import {useAppState} from '../../state/AppStateContext';
import {shareText} from '../../utils/share';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';
import {Article} from '../../types';

export function SavedFactsScreen({
  onGoToMap,
  onOpenArticle,
}: {
  onGoToMap: () => void;
  onOpenArticle: (article: Article) => void;
}) {
  const layout = useResponsiveLayout();
  const {favoriteArticles, savedFacts, removeSavedFact, toggleArticleFavorite} =
    useAppState();
  const facts = regions.filter(region => savedFacts.includes(region.id));
  const stories = articles.filter(article =>
    favoriteArticles.includes(article.id),
  );
  const savedCount = facts.length + stories.length;

  return (
    <Screen>
      <HeaderBlock
        eyebrow="Library"
        title="Saved Library"
        subtitle={`${stories.length} stories • ${facts.length} facts`}
        color={colors.yellow}
      />

      {savedCount === 0 ? (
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
            <Text style={styles.emptyTitle}>No saved items yet</Text>
            <BodyText style={styles.emptyText}>
              Favorite stories from History or save facts from the World Map to
              build your fishing knowledge library.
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
          {stories.length > 0 ? (
            <Text style={styles.sectionTitle}>Stories</Text>
          ) : null}

          {stories.map(article => (
            <Pressable
              key={article.id}
              onPress={() => onOpenArticle(article)}
              style={({pressed}) => [
                styles.storyCard,
                layout.tiny && styles.storyCardTiny,
                pressed && styles.cardPressed,
              ]}>
              <Pressable
                onPress={() => toggleArticleFavorite(article.id)}
                style={styles.delete}>
                <Text style={styles.deleteText}>×</Text>
              </Pressable>

              <View style={styles.storyHeader}>
                <Image
                  source={article.image}
                  style={[
                    styles.storyImage,
                    layout.tiny && styles.storyImageTiny,
                  ]}
                />
                <View style={styles.storyTitleWrap}>
                  <Text
                    numberOfLines={2}
                    adjustsFontSizeToFit
                    minimumFontScale={0.78}
                    style={[
                      styles.storyTitle,
                      layout.tiny && styles.storyTitleTiny,
                    ]}>
                    {article.title}
                  </Text>
                  <Text style={styles.storyMeta}>
                    {article.eyebrow} • {article.minutes} min
                  </Text>
                </View>
              </View>

              <BodyText
                style={[
                  styles.storySummary,
                  layout.tiny && styles.storySummaryTiny,
                ]}>
                {article.summary}
              </BodyText>
              <AppButton
                label="Open"
                icon="📖"
                variant="ghost"
                onPress={() => onOpenArticle(article)}
                style={styles.shareButton}
              />
            </Pressable>
          ))}

          {facts.length > 0 ? (
            <Text style={styles.sectionTitle}>Map Facts</Text>
          ) : null}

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
  sectionTitle: {
    color: colors.yellow,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginTop: 2,
  },
  storyCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(45, 116, 255, 0.34)',
    backgroundColor: colors.panelStrong,
    padding: 16,
  },
  storyCardTiny: {
    padding: 14,
  },
  cardPressed: {
    transform: [{scale: 0.99}],
  },
  storyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingRight: 44,
  },
  storyImage: {
    width: 62,
    height: 62,
    borderRadius: 12,
  },
  storyImageTiny: {
    width: 54,
    height: 54,
    borderRadius: 10,
  },
  storyTitleWrap: {
    flex: 1,
  },
  storyTitle: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '800',
  },
  storyTitleTiny: {
    fontSize: 15,
    lineHeight: 20,
  },
  storyMeta: {
    color: colors.blue,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '900',
    marginTop: 4,
  },
  storySummary: {
    marginTop: 14,
    color: colors.mutedStrong,
  },
  storySummaryTiny: {
    marginTop: 12,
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
