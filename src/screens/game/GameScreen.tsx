import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {images} from '../../assets/images';
import {AppButton} from '../../components/Buttons';
import {Screen} from '../../components/Screen';
import {Eyebrow} from '../../components/TextBits';
import {colors, titleFont} from '../../theme';
import {useAppState} from '../../state/AppStateContext';
import {shareText} from '../../utils/share';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';
import {usePersistentState} from '../../hooks/usePersistentState';
import {storageKeys} from '../../storage/keys';

type GameMode = 'intro' | 'playing' | 'success' | 'failed';

type MemoryCard = {
  id: string;
  symbol: string;
};

const TOTAL_LEVELS = 30;
const START_PAIRS = 3;
const SEA_SYMBOLS = [
  '🐟',
  '🐠',
  '🐡',
  '🦈',
  '🐬',
  '🐙',
  '🦑',
  '🪼',
  '🦀',
  '🦞',
  '🦐',
  '🦪',
  '🐚',
  '🪸',
  '🌿',
  '🌊',
  '🪷',
  '🫧',
  '🧜',
  '🧭',
  '⚓',
  '⛵',
  '🛶',
  '🏝️',
  '❄️',
  '💧',
  '🟦',
  '🟢',
  '🟡',
  '🔵',
  '🧊',
  '⭐',
];

function normalizeLevel(level: unknown) {
  const numericLevel =
    typeof level === 'number' ? level : Number.parseInt(String(level), 10);

  if (!Number.isFinite(numericLevel)) {
    return 1;
  }

  return Math.min(TOTAL_LEVELS, Math.max(1, Math.trunc(numericLevel)));
}

function getPairCount(level: number) {
  return Math.min(SEA_SYMBOLS.length, START_PAIRS + level - 1);
}

function getTimeLimit(level: number) {
  const pairs = getPairCount(level);
  return Math.min(240, 24 + pairs * 5 + Math.floor(level / 2));
}

function getReward(level: number) {
  return Math.max(1, Math.ceil(getPairCount(level) / 4));
}

function shuffleCards(cards: MemoryCard[]) {
  const nextCards = [...cards];

  for (let index = nextCards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const current = nextCards[index];
    nextCards[index] = nextCards[swapIndex];
    nextCards[swapIndex] = current;
  }

  return nextCards;
}

function buildDeck(level: number) {
  const pairCount = getPairCount(level);
  const offset = (level * 3) % SEA_SYMBOLS.length;
  const symbols = Array.from(
    {length: pairCount},
    (_, index) => SEA_SYMBOLS[(offset + index) % SEA_SYMBOLS.length],
  );
  const cards = symbols.flatMap((symbol, index) => [
    {id: `${level}-${index}-a`, symbol},
    {id: `${level}-${index}-b`, symbol},
  ]);

  return shuffleCards(cards);
}

export function GameScreen() {
  const layout = useResponsiveLayout();
  const {addFishCoins} = useAppState();
  const completionHandledRef = useRef(false);
  const [storedLevel, setStoredLevel] = usePersistentState<number>(
    storageKeys.gameLevel,
    1,
  );
  const safeLevel = normalizeLevel(storedLevel);
  const [activeLevel, setActiveLevel] = useState(safeLevel);
  const [mode, setMode] = useState<GameMode>('intro');
  const [deck, setDeck] = useState<MemoryCard[]>([]);
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [matchedCards, setMatchedCards] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(getTimeLimit(safeLevel));

  const pairCount = getPairCount(activeLevel);
  const matchedPairs = matchedCards.length / 2;
  const reward = getReward(activeLevel);
  const nextLevel = Math.min(TOTAL_LEVELS, activeLevel + 1);
  const finalLevel = activeLevel >= TOTAL_LEVELS;

  useEffect(() => {
    if (storedLevel !== safeLevel) {
      setStoredLevel(safeLevel);
    }
  }, [safeLevel, setStoredLevel, storedLevel]);

  useEffect(() => {
    if (mode !== 'playing') {
      return;
    }

    if (timeLeft <= 0) {
      setSelectedCards([]);
      setMode('failed');
      return;
    }

    const timer = setTimeout(() => setTimeLeft(value => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [mode, timeLeft]);

  const completeLevel = useCallback(() => {
    if (completionHandledRef.current) {
      return;
    }

    completionHandledRef.current = true;
    const unlockedLevel = Math.min(TOTAL_LEVELS, activeLevel + 1);
    addFishCoins(reward);

    if (unlockedLevel > safeLevel) {
      setStoredLevel(unlockedLevel);
    }

    setMode('success');
  }, [activeLevel, addFishCoins, reward, safeLevel, setStoredLevel]);

  useEffect(() => {
    if (
      mode === 'playing' &&
      deck.length > 0 &&
      matchedCards.length === deck.length
    ) {
      completeLevel();
    }
  }, [completeLevel, deck.length, matchedCards.length, mode]);

  const startLevel = useCallback(
    (level = safeLevel) => {
      const normalizedLevel = normalizeLevel(level);
      completionHandledRef.current = false;
      setActiveLevel(normalizedLevel);
      setDeck(buildDeck(normalizedLevel));
      setSelectedCards([]);
      setMatchedCards([]);
      setMoves(0);
      setTimeLeft(getTimeLimit(normalizedLevel));
      setMode('playing');
    },
    [safeLevel],
  );

  const openCard = useCallback(
    (card: MemoryCard) => {
      if (
        mode !== 'playing' ||
        selectedCards.length >= 2 ||
        selectedCards.includes(card.id) ||
        matchedCards.includes(card.id)
      ) {
        return;
      }

      const nextSelected = [...selectedCards, card.id];
      setSelectedCards(nextSelected);

      if (nextSelected.length !== 2) {
        return;
      }

      const firstCard = deck.find(item => item.id === nextSelected[0]);
      const secondCard = deck.find(item => item.id === nextSelected[1]);
      setMoves(value => value + 1);

      if (!firstCard || !secondCard) {
        setSelectedCards([]);
        return;
      }

      if (firstCard.symbol === secondCard.symbol) {
        setTimeout(() => {
          setMatchedCards(previous => [
            ...previous,
            firstCard.id,
            secondCard.id,
          ]);
          setSelectedCards([]);
        }, 340);
        return;
      }

      setTimeout(() => setSelectedCards([]), 620);
    },
    [deck, matchedCards, mode, selectedCards],
  );

  const continueNextLevel = () => {
    startLevel(finalLevel ? activeLevel : nextLevel);
  };

  const shareResult = () => {
    shareText(
      'Pair Tide Challenge',
      `I reached level ${activeLevel} with ${matchedPairs}/${pairCount} pairs collected.`,
    );
  };

  const renderCard = (card: MemoryCard) => {
    const open =
      selectedCards.includes(card.id) || matchedCards.includes(card.id);
    const matched = matchedCards.includes(card.id);

    return (
      <Pressable
        key={card.id}
        onPress={() => openCard(card)}
        style={({pressed}) => [
          styles.card,
          layout.tiny && styles.cardTiny,
          open && styles.cardOpen,
          matched && styles.cardMatched,
          pressed && !open ? styles.cardPressed : null,
        ]}>
        <Text style={[styles.cardText, layout.tiny && styles.cardTextTiny]}>
          {open ? card.symbol : '?'}
        </Text>
      </Pressable>
    );
  };

  if (mode === 'intro') {
    return (
      <Screen>
        <View style={styles.intro}>
          <Eyebrow color={colors.yellow}>Memory</Eyebrow>
          <Text
            style={[styles.introTitle, layout.tiny && styles.introTitleTiny]}>
            Pair Tide Challenge
          </Text>
          <Text style={styles.levelText}>
            Level {safeLevel} of {TOTAL_LEVELS}
          </Text>
          <Image
            source={images.marcusBass}
            style={[
              styles.introImage,
              layout.short && styles.introImageShort,
              layout.tiny && styles.introImageTiny,
            ]}
          />
          <View style={[styles.infoCard, layout.tiny && styles.infoCardTiny]}>
            <GameInfo icon="🧩" text="Open cards and collect matching pairs" />
            <GameInfo
              icon="⏱️"
              text="Clear every pair before the timer reaches zero"
            />
            <GameInfo icon="🌊" text="Each new level adds one more sea pair" />
            <GameInfo icon="💾" text="Progress resumes from your saved level" />
          </View>
          <AppButton
            label="Start Level"
            icon="▶"
            variant="warm"
            onPress={() => startLevel()}
            style={styles.startButton}
          />
        </View>
      </Screen>
    );
  }

  if (mode === 'success' || mode === 'failed') {
    const won = mode === 'success';

    return (
      <Screen>
        <Pressable onPress={() => setMode('intro')} style={styles.backButton}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <View
          style={[styles.resultHeader, layout.tiny && styles.resultHeaderTiny]}>
          <View
            style={[
              styles.resultBadge,
              won ? styles.resultBadgeGood : styles.resultBadgeBad,
              layout.tiny && styles.resultBadgeTiny,
            ]}>
            <Text style={styles.resultBadgeText}>{won ? '🏆' : '⏱️'}</Text>
          </View>
          <Text style={styles.resultTitle}>
            {won ? 'Level Complete!' : 'Time is Up'}
          </Text>
          <Text style={styles.resultSubtitle}>
            Level {activeLevel} • {matchedPairs}/{pairCount} pairs • {moves}{' '}
            moves
          </Text>
        </View>

        <View style={[styles.coinCard, layout.tiny && styles.coinCardTiny]}>
          <Text style={styles.coinLabel}>
            {won ? 'Fish Coins Earned' : 'Pairs Collected'}
          </Text>
          <Text style={styles.coinValue}>
            {won ? `+${reward}` : `${matchedPairs}/${pairCount}`}
          </Text>
          <Text style={styles.coinHint}>
            {won
              ? finalLevel
                ? 'all levels cleared'
                : `level ${nextLevel} unlocked`
              : 'try the level again'}
          </Text>
        </View>

        <View style={styles.resultActions}>
          <AppButton
            label="Try Again"
            icon="↻"
            variant="outline"
            onPress={() => startLevel(activeLevel)}
            style={styles.resultAction}
          />
          <AppButton
            label={finalLevel ? 'Replay Level' : 'Next Level'}
            icon="▶"
            disabled={!won}
            onPress={continueNextLevel}
            style={styles.resultAction}
          />
        </View>

        <AppButton
          label="Share"
          variant="warm"
          onPress={shareResult}
          style={styles.shareButton}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll={false}>
      <View style={styles.gameHeader}>
        <View>
          <Eyebrow color={colors.orange}>
            Level {activeLevel} of {TOTAL_LEVELS}
          </Eyebrow>
          <Text style={styles.gameSubtitle}>
            {matchedPairs}/{pairCount} pairs collected
          </Text>
        </View>
        <View style={styles.timerBox}>
          <Text style={styles.timerText}>{timeLeft}</Text>
          <Text style={styles.timerLabel}>sec</Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            matchedPairs >= pairCount * 0.25 && styles.progressFillQuarter,
            matchedPairs >= pairCount * 0.5 && styles.progressFillHalf,
            matchedPairs >= pairCount * 0.75 && styles.progressFillThreeQuarter,
            matchedPairs === pairCount && styles.progressFillFull,
          ]}
        />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.boardScroll}>
        <View style={[styles.board, layout.tiny && styles.boardTiny]}>
          {deck.map(renderCard)}
        </View>
      </ScrollView>

      <View style={styles.playFooter}>
        <Text style={styles.footerText}>Moves: {moves}</Text>
        <Text style={styles.footerText}>Reward: +{reward} 🐟</Text>
      </View>
    </Screen>
  );
}

function GameInfo({icon, text}: {icon: string; text: string}) {
  return (
    <View style={styles.infoLine}>
      <Text style={styles.infoIcon}>{icon}</Text>
      <Text style={styles.infoText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: {
    flex: 1,
    justifyContent: 'center',
  },
  introTitle: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
  },
  introTitleTiny: {
    fontSize: 21,
    lineHeight: 26,
  },
  levelText: {
    color: colors.yellow,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 4,
  },
  introImage: {
    width: '100%',
    height: 248,
    resizeMode: 'contain',
    marginTop: 12,
  },
  introImageShort: {
    height: 214,
  },
  introImageTiny: {
    height: 178,
  },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 138, 0, 0.3)',
    backgroundColor: colors.panelStrong,
    padding: 14,
    gap: 12,
  },
  infoCardTiny: {
    padding: 12,
    gap: 9,
  },
  infoLine: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  infoIcon: {
    width: 24,
    fontSize: 16,
  },
  infoText: {
    flex: 1,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '800',
  },
  startButton: {
    marginTop: 14,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  gameSubtitle: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '800',
    marginTop: -3,
  },
  timerBox: {
    minWidth: 58,
    minHeight: 58,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panelStrong,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  timerText: {
    color: colors.text,
    fontSize: 19,
    lineHeight: 23,
    fontWeight: '900',
  },
  timerLabel: {
    color: colors.blue,
    fontSize: 10,
    fontWeight: '900',
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.borderSoft,
    marginTop: 14,
    overflow: 'hidden',
  },
  progressFill: {
    width: '8%',
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.orange,
  },
  progressFillQuarter: {
    width: '25%',
  },
  progressFillHalf: {
    width: '50%',
  },
  progressFillThreeQuarter: {
    width: '75%',
  },
  progressFillFull: {
    width: '100%',
    backgroundColor: colors.green,
  },
  boardScroll: {
    paddingTop: 18,
    paddingBottom: 12,
  },
  board: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 9,
  },
  boardTiny: {
    rowGap: 7,
  },
  card: {
    width: '23.5%',
    aspectRatio: 0.86,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.panelStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTiny: {
    width: '31.5%',
    borderRadius: 10,
  },
  cardOpen: {
    backgroundColor: 'rgba(45, 116, 255, 0.16)',
    borderColor: colors.blue,
  },
  cardMatched: {
    backgroundColor: 'rgba(53, 209, 116, 0.14)',
    borderColor: colors.green,
  },
  cardPressed: {
    transform: [{scale: 0.97}],
  },
  cardText: {
    color: colors.mutedStrong,
    fontSize: 27,
    lineHeight: 32,
    fontWeight: '900',
  },
  cardTextTiny: {
    fontSize: 23,
    lineHeight: 28,
  },
  playFooter: {
    minHeight: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.bgSoft,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  footerText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '900',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.bgSoft,
  },
  backText: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '900',
  },
  resultHeader: {
    alignItems: 'center',
    marginTop: 6,
  },
  resultHeaderTiny: {
    marginTop: 0,
  },
  resultBadge: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  resultBadgeGood: {
    backgroundColor: 'rgba(255, 221, 24, 0.1)',
    borderColor: 'rgba(255, 221, 24, 0.4)',
  },
  resultBadgeBad: {
    backgroundColor: 'rgba(255, 52, 31, 0.12)',
    borderColor: 'rgba(255, 52, 31, 0.42)',
  },
  resultBadgeTiny: {
    width: 66,
    height: 66,
    borderRadius: 33,
  },
  resultBadgeText: {
    fontSize: 36,
  },
  resultTitle: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '800',
    marginTop: 12,
  },
  resultSubtitle: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 4,
  },
  coinCard: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 221, 24, 0.32)',
    backgroundColor: colors.panelStrong,
    alignItems: 'center',
    padding: 18,
    marginTop: 22,
  },
  coinCardTiny: {
    padding: 14,
    marginTop: 14,
  },
  coinLabel: {
    color: colors.yellow,
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    fontWeight: '900',
  },
  coinValue: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '900',
    marginTop: 4,
  },
  coinHint: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  resultActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  resultAction: {
    flex: 1,
  },
  shareButton: {
    marginTop: 14,
  },
});
