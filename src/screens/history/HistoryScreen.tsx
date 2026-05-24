import React from 'react';
import {ImageBackground, Pressable, StyleSheet, Text, View} from 'react-native';
import {articles} from '../../data/articles';
import {Article} from '../../types';
import {Screen} from '../../components/Screen';
import {AppButton} from '../../components/Buttons';
import {BodyText, Eyebrow, HeaderBlock} from '../../components/TextBits';
import {colors, titleFont} from '../../theme';
import {useAppState} from '../../state/AppStateContext';
import {shareText} from '../../utils/share';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';

export function HistoryScreen({
  onOpenArticle,
}: {
  onOpenArticle: (article: Article) => void;
}) {
  const {favoriteArticles, toggleArticleFavorite} = useAppState();
  const layout = useResponsiveLayout();

  return (
    <Screen>
      <HeaderBlock
        eyebrow="Explore"
        title="Fish History"
        subtitle="Thousands of years in your hands"
      />

      {articles.map(article => {
        const favorite = favoriteArticles.includes(article.id);

        return (
          <Pressable
            key={article.id}
            onPress={() => onOpenArticle(article)}
            style={({pressed}) => [
              styles.card,
              favorite && styles.cardFavorite,
              pressed && styles.cardPressed,
            ]}>
            <ImageBackground
              source={article.image}
              imageStyle={styles.image}
              style={[
                styles.imageWrap,
                layout.short && styles.imageWrapShort,
                layout.tiny && styles.imageWrapTiny,
              ]}>
              <View style={styles.imageOverlay} />
              <View style={styles.cardTop}>
                <Eyebrow>{article.eyebrow}</Eyebrow>
                {favorite ? (
                  <Text style={styles.favoritePill}>⭐ Favorite</Text>
                ) : null}
              </View>
            </ImageBackground>

            <View style={[styles.copy, layout.tiny && styles.copyTiny]}>
              <View style={styles.titleRow}>
                <Text
                  adjustsFontSizeToFit
                  minimumFontScale={0.82}
                  numberOfLines={2}
                  style={[
                    styles.cardTitle,
                    layout.tiny && styles.cardTitleTiny,
                  ]}>
                  {article.title}
                </Text>
                <Text style={styles.minutes}>◷ {article.minutes} min</Text>
              </View>
              <BodyText style={styles.summary}>{article.summary}</BodyText>
              <View style={styles.actions}>
                <AppButton
                  label={favorite ? 'Saved' : 'Favorite'}
                  icon={favorite ? '❤️' : '♡'}
                  variant={favorite ? 'danger' : 'outline'}
                  onPress={() => toggleArticleFavorite(article.id)}
                  style={styles.smallButton}
                />
                <AppButton
                  label="Share"
                  icon="🔗"
                  variant="ghost"
                  onPress={() => shareText(article.title, article.summary)}
                  style={styles.smallButton}
                />
              </View>
            </View>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.panel,
    marginBottom: 16,
  },
  cardFavorite: {
    borderColor: 'rgba(255, 221, 24, 0.5)',
  },
  cardPressed: {
    transform: [{scale: 0.99}],
  },
  imageWrap: {
    height: 154,
    justifyContent: 'flex-end',
  },
  imageWrapShort: {
    height: 138,
  },
  imageWrapTiny: {
    height: 122,
  },
  image: {
    resizeMode: 'cover',
  },
  imageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.darkOverlay,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 14,
    paddingBottom: 12,
  },
  favoritePill: {
    color: colors.yellow,
    fontSize: 10,
    fontWeight: '900',
    borderWidth: 1,
    borderColor: 'rgba(255, 221, 24, 0.45)',
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 5,
    overflow: 'hidden',
    backgroundColor: 'rgba(255, 221, 24, 0.12)',
  },
  copy: {
    padding: 14,
  },
  copyTiny: {
    padding: 12,
  },
  titleRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  cardTitle: {
    flex: 1,
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '800',
  },
  cardTitleTiny: {
    fontSize: 16,
    lineHeight: 21,
  },
  minutes: {
    color: '#56698c',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  summary: {
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 14,
  },
  smallButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 18,
  },
});
