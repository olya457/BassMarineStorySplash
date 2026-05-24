import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {Image, Pressable, StyleSheet, Text, View} from 'react-native';
import {images} from '../../assets/images';
import {AppButton} from '../../components/Buttons';
import {Screen} from '../../components/Screen';
import {quizQuestions} from '../../data/quiz';
import {
  colors,
  TAB_BAR_BOTTOM_GAP,
  TAB_BAR_HEIGHT,
  titleFont,
} from '../../theme';
import {shareText} from '../../utils/share';
import {useResponsiveLayout} from '../../hooks/useResponsiveLayout';
import {usePersistentState} from '../../hooks/usePersistentState';
import {storageKeys} from '../../storage/keys';

const QUESTIONS_PER_LEVEL = 5;
const PASSING_SCORE = 4;
const TOTAL_LEVELS = Math.max(
  1,
  Math.floor(quizQuestions.length / QUESTIONS_PER_LEVEL),
);

type QuizMode = 'intro' | 'question' | 'result';

type QuizResult = {
  id: string;
  question: string;
  selectedAnswer: boolean | null;
  correctAnswer: boolean;
  correct: boolean;
};

function normalizeLevel(level: unknown) {
  const numericLevel =
    typeof level === 'number' ? level : Number.parseInt(String(level), 10);

  if (!Number.isFinite(numericLevel)) {
    return 1;
  }

  return Math.min(TOTAL_LEVELS, Math.max(1, Math.trunc(numericLevel)));
}

export function QuizScreen() {
  const layout = useResponsiveLayout();
  const [currentLevel, setCurrentLevel] = usePersistentState<number>(
    storageKeys.quizLevel,
    1,
  );
  const safeLevel = normalizeLevel(currentLevel);
  const questions = useMemo(() => {
    const start = (safeLevel - 1) * QUESTIONS_PER_LEVEL;
    const levelQuestions = quizQuestions.slice(
      start,
      start + QUESTIONS_PER_LEVEL,
    );

    return levelQuestions.length === QUESTIONS_PER_LEVEL
      ? levelQuestions
      : quizQuestions.slice(0, QUESTIONS_PER_LEVEL);
  }, [safeLevel]);
  const [mode, setMode] = useState<QuizMode>('intro');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [locked, setLocked] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<boolean | null>(null);
  const [results, setResults] = useState<QuizResult[]>([]);
  const currentQuestion = questions[questionIndex] ?? questions[0];

  useEffect(() => {
    if (currentLevel !== safeLevel) {
      setCurrentLevel(safeLevel);
    }
  }, [currentLevel, safeLevel, setCurrentLevel]);

  useEffect(() => {
    if (mode === 'question' && questionIndex >= questions.length) {
      setQuestionIndex(0);
      setTimeLeft(15);
      setLocked(false);
      setSelectedAnswer(null);
    }
  }, [mode, questionIndex, questions.length]);

  const startQuiz = (level = safeLevel) => {
    if (level !== safeLevel) {
      setCurrentLevel(level);
    }

    setQuestionIndex(0);
    setTimeLeft(15);
    setLocked(false);
    setSelectedAnswer(null);
    setResults([]);
    setMode('question');
  };

  const finishQuestion = useCallback(
    (answer: boolean | null) => {
      if (locked || !currentQuestion) {
        return;
      }

      const correct = answer === currentQuestion.answer;
      setLocked(true);
      setSelectedAnswer(answer);
      setResults(previous => [
        ...previous,
        {
          id: currentQuestion.id,
          question: currentQuestion.question,
          selectedAnswer: answer,
          correctAnswer: currentQuestion.answer,
          correct,
        },
      ]);

      setTimeout(() => {
        if (questionIndex >= questions.length - 1) {
          setMode('result');
        } else {
          setQuestionIndex(value => value + 1);
          setTimeLeft(15);
          setSelectedAnswer(null);
          setLocked(false);
        }
      }, 720);
    },
    [currentQuestion, locked, questionIndex, questions.length],
  );

  useEffect(() => {
    if (mode !== 'question' || locked) {
      return;
    }

    if (timeLeft <= 0) {
      finishQuestion(null);
      return;
    }

    const timer = setTimeout(() => setTimeLeft(value => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [finishQuestion, locked, mode, timeLeft]);

  if (mode === 'intro') {
    return (
      <Screen>
        <View
          style={[
            styles.intro,
            (layout.short || layout.tiny) && styles.introCompact,
          ]}>
          <Text
            style={[
              styles.introTitle,
              layout.short && styles.introTitleShort,
              layout.tiny && styles.introTitleTiny,
            ]}>
            Fish Knowledge Quiz
          </Text>
          <Text
            style={[styles.levelText, layout.short && styles.levelTextShort]}>
            Level {safeLevel} of {TOTAL_LEVELS}
          </Text>
          <Image
            source={images.marcusReading}
            style={[
              styles.introImage,
              layout.short && styles.introImageShort,
              layout.tiny && styles.introImageTiny,
            ]}
          />
          <View
            style={[
              styles.infoCard,
              layout.short && styles.infoCardShort,
              layout.tiny && styles.infoCardTiny,
            ]}>
            <InfoLine
              compact={layout.short || layout.tiny}
              icon="❔"
              text="5 true/false questions"
            />
            <InfoLine
              compact={layout.short || layout.tiny}
              icon="🎯"
              text="4 correct answers needed to pass"
            />
            <InfoLine
              compact={layout.short || layout.tiny}
              icon="⏱️"
              text="15 seconds per question"
            />
            <InfoLine
              compact={layout.short || layout.tiny}
              icon="📊"
              text="Progress continues from your saved level"
            />
          </View>
          <AppButton
            label="Start Quiz"
            icon="▶"
            variant="warm"
            onPress={startQuiz}
            style={[
              styles.startButton,
              layout.short && styles.startButtonShort,
              layout.tiny && styles.startButtonTiny,
            ]}
          />
        </View>
      </Screen>
    );
  }

  if (mode === 'result') {
    const correctCount = results.filter(item => item.correct).length;
    const percent = Math.round((correctCount / questions.length) * 100);
    const passed = correctCount >= PASSING_SCORE;
    const lastLevel = safeLevel >= TOTAL_LEVELS;
    const nextLevel = Math.min(safeLevel + 1, TOTAL_LEVELS);

    return (
      <Screen
        contentStyle={[
          layout.short && styles.resultContentShort,
          layout.tiny && styles.resultContentTiny,
        ]}>
        <Pressable
          onPress={() => setMode('intro')}
          style={[styles.backButton, layout.tiny && styles.backButtonTiny]}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>
        <View
          style={[styles.resultHeader, layout.tiny && styles.resultHeaderTiny]}>
          <View
            style={[styles.scoreCircle, layout.tiny && styles.scoreCircleTiny]}>
            <Text
              style={[styles.scoreText, layout.tiny && styles.scoreTextTiny]}>
              {correctCount}/{questions.length}
            </Text>
            <Text style={styles.scoreLabel}>correct</Text>
          </View>
          <Text
            adjustsFontSizeToFit
            numberOfLines={1}
            minimumFontScale={0.72}
            style={[styles.resultTitle, layout.tiny && styles.resultTitleTiny]}>
            {passed
              ? correctCount === questions.length
                ? '🏆 Excellent!'
                : '✅ Level Passed!'
              : '🎣 Try Again'}
          </Text>
          <Text
            adjustsFontSizeToFit
            numberOfLines={1}
            minimumFontScale={0.78}
            style={[
              styles.resultSubtitle,
              layout.tiny && styles.resultSubtitleTiny,
            ]}>
            Level {safeLevel} of {TOTAL_LEVELS} • {percent}% accuracy
          </Text>
          <Text
            style={[
              styles.passText,
              passed ? styles.passTextGood : styles.passTextBad,
            ]}>
            {passed ? 'Passed' : 'Not passed: need 4/5 correct'}
          </Text>
        </View>

        <View style={[styles.resultList, layout.tiny && styles.resultListTiny]}>
          {results.map(item => (
            <View
              key={item.id}
              style={[styles.resultRow, layout.tiny && styles.resultRowTiny]}>
              <View
                style={[
                  styles.resultIcon,
                  layout.tiny && styles.resultIconTiny,
                  item.correct ? styles.resultIconGood : styles.resultIconBad,
                ]}>
                <Text style={styles.resultIconText}>
                  {item.correct ? '✓' : '×'}
                </Text>
              </View>
              <Text
                style={[
                  styles.resultQuestion,
                  layout.tiny && styles.resultQuestionTiny,
                ]}>
                {item.question}
              </Text>
            </View>
          ))}
        </View>

        <View
          style={[
            styles.resultActions,
            layout.narrow && styles.resultActionsStack,
          ]}>
          <AppButton
            label="Try Again"
            icon="↻"
            variant="outline"
            onPress={() => startQuiz()}
            style={[
              styles.resultAction,
              layout.narrow && styles.resultActionStack,
            ]}
          />
          <AppButton
            label={lastLevel ? 'All Levels Done' : 'Next Level'}
            icon="▶"
            disabled={!passed || lastLevel}
            onPress={() => startQuiz(nextLevel)}
            style={[
              styles.resultAction,
              layout.narrow && styles.resultActionStack,
            ]}
          />
        </View>

        <AppButton
          label="Share"
          onPress={() =>
            shareText(
              'Fish Knowledge Quiz',
              `I scored ${correctCount}/${questions.length} in Fish Knowledge Quiz.`,
            )
          }
          style={[styles.shareButton, layout.tiny && styles.shareButtonTiny]}
        />
      </Screen>
    );
  }

  return (
    <Screen
      scroll={false}
      contentStyle={[
        styles.quizContent,
        layout.short && styles.quizContentShort,
        layout.tiny && styles.quizContentTiny,
      ]}>
      <View
        style={[
          styles.quizTop,
          (layout.short || layout.narrow) && styles.quizTopCompact,
          layout.tiny && styles.quizTopTiny,
        ]}>
        <View style={styles.quizTopCopy}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.74}
            style={[
              styles.progressText,
              layout.tiny && styles.progressTextTiny,
            ]}>
            Question {questionIndex + 1} / {questions.length}
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.74}
            style={[styles.levelBadge, layout.tiny && styles.levelBadgeTiny]}>
            Level {safeLevel}/{TOTAL_LEVELS}
          </Text>
        </View>
        <View
          style={[
            styles.timerCircle,
            layout.tiny && styles.timerCircleTiny,
            timeLeft <= 6 ? styles.timerWarning : styles.timerNormal,
          ]}>
          <Text style={styles.timerText}>{timeLeft}</Text>
        </View>
      </View>

      <View
        style={[
          styles.progressBars,
          layout.short && styles.progressBarsShort,
          layout.tiny && styles.progressBarsTiny,
        ]}>
        {questions.map((question, index) => (
          <View
            key={question.id}
            style={[
              styles.progressBar,
              index <= questionIndex && styles.progressBarActive,
            ]}
          />
        ))}
      </View>

      <View
        style={[
          styles.questionCard,
          layout.short && styles.questionCardShort,
          layout.tiny && styles.questionCardTiny,
        ]}>
        <Text
          style={[
            styles.questionEyebrow,
            layout.tiny && styles.questionEyebrowTiny,
          ]}>
          True or False?
        </Text>
        <Text
          adjustsFontSizeToFit
          numberOfLines={layout.tiny ? 6 : 8}
          minimumFontScale={layout.tiny ? 0.62 : 0.72}
          style={[styles.questionText, layout.tiny && styles.questionTextTiny]}>
          {currentQuestion.question}
        </Text>
      </View>

      <View
        style={[
          styles.answerRow,
          layout.short && styles.answerRowShort,
          layout.tiny && styles.answerRowTiny,
        ]}>
        <AnswerButton
          label="TRUE"
          selected={selectedAnswer === true}
          correct={currentQuestion.answer === true}
          locked={locked}
          compact={layout.tiny}
          onPress={() => finishQuestion(true)}
        />
        <AnswerButton
          label="FALSE"
          selected={selectedAnswer === false}
          correct={currentQuestion.answer === false}
          locked={locked}
          compact={layout.tiny}
          onPress={() => finishQuestion(false)}
        />
      </View>
    </Screen>
  );
}

function InfoLine({
  icon,
  text,
  compact,
}: {
  icon: string;
  text: string;
  compact?: boolean;
}) {
  return (
    <View style={[styles.infoLine, compact && styles.infoLineTiny]}>
      <Text style={[styles.infoIcon, compact && styles.infoIconTiny]}>
        {icon}
      </Text>
      <Text style={[styles.infoText, compact && styles.infoTextTiny]}>
        {text}
      </Text>
    </View>
  );
}

function AnswerButton({
  label,
  selected,
  correct,
  locked,
  compact,
  onPress,
}: {
  label: string;
  selected: boolean;
  correct: boolean;
  locked: boolean;
  compact: boolean;
  onPress: () => void;
}) {
  const variant = locked && selected && !correct ? 'danger' : 'ghost';
  const activeStyle =
    locked && selected && correct ? styles.answerCorrect : null;

  return (
    <Pressable
      onPress={onPress}
      disabled={locked}
      style={({pressed}) => [
        styles.answerButton,
        selected && styles.answerSelected,
        activeStyle,
        variant === 'danger' && styles.answerWrong,
        compact && styles.answerButtonCompact,
        pressed && !locked ? styles.answerPressed : null,
      ]}>
      <Text style={styles.answerMark}>{label === 'TRUE' ? '✓' : '×'}</Text>
      <Text style={styles.answerText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  intro: {
    flex: 1,
    justifyContent: 'center',
  },
  introCompact: {
    justifyContent: 'flex-start',
  },
  introTitle: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 26,
    lineHeight: 34,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 18,
  },
  introTitleShort: {
    fontSize: 24,
    lineHeight: 30,
    marginBottom: 8,
  },
  introTitleTiny: {
    fontSize: 22,
    lineHeight: 28,
    marginBottom: 10,
  },
  levelText: {
    color: colors.blue,
    fontSize: 13,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 10,
  },
  levelTextShort: {
    marginBottom: 6,
  },
  introImage: {
    width: '100%',
    height: 285,
    resizeMode: 'contain',
  },
  introImageShort: {
    height: 172,
  },
  introImageTiny: {
    height: 148,
  },
  infoCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 138, 0, 0.28)',
    backgroundColor: colors.panelStrong,
    padding: 18,
    gap: 18,
    marginTop: -8,
  },
  infoCardShort: {
    padding: 14,
    gap: 11,
    borderRadius: 14,
    marginTop: -2,
  },
  infoCardTiny: {
    padding: 12,
    gap: 10,
    borderRadius: 14,
  },
  infoLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoLineTiny: {
    gap: 8,
  },
  infoIcon: {
    width: 22,
    fontSize: 18,
  },
  infoIconTiny: {
    width: 18,
    fontSize: 15,
  },
  infoText: {
    flex: 1,
    color: colors.muted,
    fontSize: 14,
    fontWeight: '800',
  },
  infoTextTiny: {
    fontSize: 12,
    lineHeight: 17,
  },
  startButton: {
    marginTop: 28,
  },
  startButtonShort: {
    marginTop: 14,
  },
  startButtonTiny: {
    marginTop: 12,
  },
  quizContent: {
    justifyContent: 'space-between',
  },
  quizContentShort: {
    paddingBottom: TAB_BAR_HEIGHT + TAB_BAR_BOTTOM_GAP + 14,
  },
  quizContentTiny: {
    paddingBottom: TAB_BAR_HEIGHT + TAB_BAR_BOTTOM_GAP + 10,
  },
  quizTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
    gap: 12,
  },
  quizTopCompact: {
    marginBottom: 16,
  },
  quizTopTiny: {
    marginBottom: 10,
    gap: 8,
  },
  quizTopCopy: {
    flex: 1,
    gap: 4,
  },
  progressText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '900',
  },
  progressTextTiny: {
    fontSize: 11,
  },
  levelBadge: {
    color: colors.blue,
    fontSize: 12,
    fontWeight: '900',
  },
  levelBadgeTiny: {
    fontSize: 10,
  },
  timerCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.panel,
  },
  timerCircleTiny: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 3,
  },
  timerNormal: {
    borderColor: colors.blue,
  },
  timerWarning: {
    borderColor: colors.yellow,
  },
  timerText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  progressBars: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 22,
  },
  progressBarsShort: {
    marginBottom: 16,
  },
  progressBarsTiny: {
    marginBottom: 10,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderSoft,
  },
  progressBarActive: {
    backgroundColor: colors.blue,
  },
  questionCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.panelStrong,
    padding: 20,
    justifyContent: 'center',
  },
  questionCardShort: {
    padding: 18,
    borderRadius: 13,
  },
  questionCardTiny: {
    padding: 14,
    borderRadius: 12,
  },
  questionEyebrow: {
    color: colors.blue,
    fontSize: 12,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    fontWeight: '900',
    marginBottom: 18,
  },
  questionEyebrowTiny: {
    fontSize: 10,
    marginBottom: 12,
  },
  questionText: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 22,
    lineHeight: 29,
    fontWeight: '800',
    flexShrink: 1,
  },
  questionTextTiny: {
    fontSize: 18,
    lineHeight: 24,
  },
  answerRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 22,
  },
  answerRowShort: {
    marginTop: 16,
  },
  answerRowTiny: {
    gap: 8,
    marginTop: 10,
  },
  answerButton: {
    flex: 1,
    minHeight: 66,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.bgSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerButtonCompact: {
    minHeight: 50,
    borderRadius: 12,
  },
  answerSelected: {
    borderColor: colors.blue,
    backgroundColor: 'rgba(45, 116, 255, 0.12)',
  },
  answerCorrect: {
    borderColor: colors.green,
    backgroundColor: 'rgba(53, 209, 116, 0.14)',
  },
  answerWrong: {
    borderColor: colors.red,
    backgroundColor: 'rgba(255, 52, 31, 0.14)',
  },
  answerPressed: {
    transform: [{scale: 0.98}],
  },
  answerMark: {
    color: colors.mutedStrong,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '900',
  },
  answerText: {
    color: colors.mutedStrong,
    fontSize: 13,
    fontWeight: '900',
    marginTop: 4,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bgSoft,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  backButtonTiny: {
    width: 34,
    height: 34,
    borderRadius: 17,
  },
  backText: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 30,
    fontWeight: '900',
  },
  resultHeader: {
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 24,
  },
  resultHeaderTiny: {
    marginBottom: 12,
  },
  resultContentShort: {
    paddingBottom: TAB_BAR_HEIGHT + TAB_BAR_BOTTOM_GAP + 14,
  },
  resultContentTiny: {
    paddingBottom: TAB_BAR_HEIGHT + TAB_BAR_BOTTOM_GAP + 10,
  },
  scoreCircle: {
    width: 116,
    height: 116,
    borderRadius: 58,
    borderWidth: 8,
    borderColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.panel,
  },
  scoreCircleTiny: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 6,
  },
  scoreText: {
    color: colors.text,
    fontSize: 29,
    fontWeight: '900',
  },
  scoreTextTiny: {
    fontSize: 24,
  },
  scoreLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '900',
  },
  resultTitle: {
    color: colors.text,
    fontFamily: titleFont,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    marginTop: 20,
  },
  resultTitleTiny: {
    fontSize: 21,
    lineHeight: 26,
    marginTop: 14,
  },
  resultSubtitle: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '800',
    marginTop: 4,
  },
  resultSubtitleTiny: {
    fontSize: 11,
  },
  passText: {
    fontSize: 12,
    fontWeight: '900',
    marginTop: 8,
  },
  passTextGood: {
    color: colors.green,
  },
  passTextBad: {
    color: colors.red,
  },
  resultList: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.panel,
    overflow: 'hidden',
  },
  resultListTiny: {
    borderRadius: 12,
  },
  resultRow: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(21, 40, 68, 0.7)',
  },
  resultRowTiny: {
    minHeight: 50,
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  resultIcon: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultIconTiny: {
    width: 22,
    height: 22,
    borderRadius: 11,
  },
  resultIconGood: {
    backgroundColor: 'rgba(45, 116, 255, 0.2)',
  },
  resultIconBad: {
    backgroundColor: 'rgba(255, 52, 31, 0.2)',
  },
  resultIconText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
  resultQuestion: {
    flex: 1,
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '700',
  },
  resultQuestionTiny: {
    fontSize: 11,
    lineHeight: 16,
  },
  resultActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  resultActionsStack: {
    flexDirection: 'column',
    gap: 10,
  },
  resultAction: {
    flex: 1,
  },
  resultActionStack: {
    flex: 0,
  },
  shareButton: {
    marginTop: 12,
  },
  shareButtonTiny: {
    marginTop: 10,
  },
});
