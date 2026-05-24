import React from 'react';
import {ImageBackground, Pressable, StyleSheet, Text, View} from 'react-native';
import {Article} from '../../types';
import {Screen} from '../../components/Screen';
import {AppButton} from '../../components/Buttons';
import {BodyText, Eyebrow} from '../../components/TextBits';
import {colors, titleFont} from '../../theme';
import {useAppState} from '../../state/AppStateContext';
import {shareText} from '../../utils/share';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';

export function ArticleDetailScreen({
  article,
  onBack,
}: {
  article: Article;
  onBack: () => void;
}) {
  const {favoriteArticles, toggleArticleFavorite} = useAppState();
  const layout = useResponsiveLayout();
  const favorite = favoriteArticles.includes(article.id);

  return (
    <Screen contentStyle={styles.content}>
      <ImageBackground
        source={article.image}
        imageStyle={styles.heroImage}
        style={[
          styles.hero,
          layout.short && styles.heroShort,
          layout.tiny && styles.heroTiny,
        ]}>
        <View style={styles.heroOverlay} />
        <Pressable onPress={onBack} style={styles.back}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
      </ImageBackground>

      <View style={styles.article}>
        <Eyebrow>{article.eyebrow}</Eyebrow>
        <Text
          adjustsFontSizeToFit
          minimumFontScale={0.82}
          style={[styles.title, layout.tiny && styles.titleTiny]}>
          {article.title}
        </Text>
        <Text style={styles.meta}>
          ◷ {article.minutes} min read • 🐟 Fishing archive
        </Text>

        {article.paragraphs.map(paragraph => (
          <BodyText key={paragraph} style={styles.paragraph}>
            {paragraph}
          </BodyText>
        ))}

        <View style={styles.divider} />
        <View style={styles.actions}>
          <AppButton
            label={favorite ? 'Unfavorite' : 'Add to Favorites'}
            icon={favorite ? '❤️' : '♡'}
            variant={favorite ? 'danger' : 'ghost'}
            onPress={() => toggleArticleFavorite(article.id)}
            style={styles.action}
          />
          <AppButton
            label="Share"
            icon="🔗"
            variant="ghost"
            onPress={() => shareText(article.title, article.summary)}
            style={styles.action}
          />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 0,
    paddingTop: 0,
  },
  hero: {
    height: 220,
    justifyContent: 'flex-start',
  },
  heroShort: {
    height: 190,
  },
  heroTiny: {
    height: 164,
  },
  heroImage: {
    resizeMode: 'cover',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 10, 20, 0.52)',
  },
  back: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginTop: 46,
    marginLeft: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(5, 10, 20, 0.72)',
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  backText: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '900',
  },
  article: {
    paddingHorizontal: 18,
    paddingTop: 18,
  },
  title: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 24,
    lineHeight: 31,
    fontWeight: '800',
    marginTop: 4,
  },
  titleTiny: {
    fontSize: 21,
    lineHeight: 27,
  },
  meta: {
    color: '#8e7435',
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '900',
    marginTop: 16,
  },
  paragraph: {
    marginTop: 20,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSoft,
    marginTop: 24,
    marginBottom: 14,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  action: {
    flex: 1,
  },
});
