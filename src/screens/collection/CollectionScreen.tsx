import React from 'react';
import {
  Alert,
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {Screen} from '../../components/Screen';
import {HeaderBlock} from '../../components/TextBits';
import {wallpapers} from '../../data/wallpapers';
import {colors} from '../../theme';
import {useAppState} from '../../state/AppStateContext';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';

export function CollectionScreen() {
  const layout = useResponsiveLayout();
  const {fishCoins, unlockedWallpapers, unlockWallpaper} = useAppState();

  const tryUnlock = (id: string, cost: number) => {
    const unlocked = unlockWallpaper(id, cost);
    if (!unlocked) {
      Alert.alert(
        'More Fish Coins Needed',
        'Play the memory game to earn more coins.',
      );
    }
  };

  const openWallpaper = (title: string) => {
    Alert.alert(title, 'This wallpaper is open in your collection.');
  };

  return (
    <Screen>
      <HeaderBlock
        eyebrow="Shop"
        title="Wallpaper Collection"
        color={colors.yellow}
      />

      <View style={styles.walletRow}>
        <Text style={styles.wallet}>🐟 {fishCoins} Fish Coins</Text>
        <Text style={styles.unlockedText}>
          • {unlockedWallpapers.length} unlocked
        </Text>
      </View>

      <View style={[styles.grid, layout.tiny && styles.gridTiny]}>
        {wallpapers.map(wallpaper => {
          const unlocked = unlockedWallpapers.includes(wallpaper.id);

          return (
            <Pressable
              key={wallpaper.id}
              onPress={() =>
                unlocked
                  ? openWallpaper(wallpaper.title)
                  : tryUnlock(wallpaper.id, wallpaper.cost)
              }
              style={({pressed}) => [
                styles.tile,
                layout.tiny && styles.tileTiny,
                unlocked && styles.tileUnlocked,
                pressed && styles.tilePressed,
              ]}>
              <ImageBackground
                source={wallpaper.image}
                imageStyle={styles.tileImage}
                style={styles.tileImageWrap}>
                <View style={styles.tileShade} />
                <Text style={styles.lock}>{unlocked ? '✓' : '🔒'}</Text>
                <View style={styles.tileFooter}>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.7}
                    style={styles.tileTitle}>
                    {wallpaper.title}
                  </Text>
                  <Text style={styles.cost}>🐟 {wallpaper.cost} coins</Text>
                </View>
              </ImageBackground>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  walletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18,
  },
  wallet: {
    color: colors.yellow,
    fontSize: 13,
    fontWeight: '900',
    borderWidth: 1,
    borderColor: 'rgba(255, 221, 24, 0.42)',
    backgroundColor: 'rgba(255, 221, 24, 0.1)',
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
    overflow: 'hidden',
  },
  unlockedText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  gridTiny: {
    rowGap: 10,
  },
  tile: {
    width: '48%',
    aspectRatio: 0.78,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.panel,
  },
  tileTiny: {
    borderRadius: 12,
  },
  tileUnlocked: {
    borderColor: colors.blue,
  },
  tilePressed: {
    transform: [{scale: 0.98}],
  },
  tileImageWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    padding: 10,
  },
  tileImage: {
    resizeMode: 'cover',
  },
  tileShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
  },
  lock: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 26,
    height: 26,
    borderRadius: 13,
    overflow: 'hidden',
    textAlign: 'center',
    textAlignVertical: 'center',
    color: colors.yellow,
    backgroundColor: 'rgba(0, 0, 0, 0.62)',
    fontSize: 13,
    lineHeight: 26,
    fontWeight: '900',
  },
  tileFooter: {
    gap: 2,
  },
  tileTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '900',
  },
  cost: {
    color: colors.yellow,
    fontSize: 11,
    fontWeight: '900',
  },
});
