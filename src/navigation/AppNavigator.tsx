import React, {useState} from 'react';
import {StyleSheet, View} from 'react-native';
import {TabBar} from '../components/TabBar';
import {colors} from '../theme';
import {Article, TabKey} from '../types';
import {HistoryScreen} from '../screens/history/HistoryScreen';
import {ArticleDetailScreen} from '../screens/history/ArticleDetailScreen';
import {MapScreen} from '../screens/map/MapScreen';
import {QuizScreen} from '../screens/quiz/QuizScreen';
import {GameScreen} from '../screens/game/GameScreen';
import {SavedFactsScreen} from '../screens/saved/SavedFactsScreen';
import {CollectionScreen} from '../screens/collection/CollectionScreen';

export function AppNavigator() {
  const [activeTab, setActiveTab] = useState<TabKey>('history');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  const changeTab = (tab: TabKey) => {
    setSelectedArticle(null);
    setActiveTab(tab);
  };

  return (
    <View style={styles.root}>
      {selectedArticle ? (
        <ArticleDetailScreen
          article={selectedArticle}
          onBack={() => setSelectedArticle(null)}
        />
      ) : activeTab === 'history' ? (
        <HistoryScreen onOpenArticle={setSelectedArticle} />
      ) : activeTab === 'map' ? (
        <MapScreen />
      ) : activeTab === 'quiz' ? (
        <QuizScreen />
      ) : activeTab === 'game' ? (
        <GameScreen />
      ) : activeTab === 'saved' ? (
        <SavedFactsScreen
          onGoToMap={() => changeTab('map')}
          onOpenArticle={setSelectedArticle}
        />
      ) : (
        <CollectionScreen />
      )}
      <TabBar activeTab={activeTab} onChange={changeTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
