import {ImageSourcePropType} from 'react-native';

export type TabKey = 'history' | 'map' | 'quiz' | 'game' | 'saved' | 'collect';

export type Article = {
  id: string;
  title: string;
  eyebrow: string;
  minutes: number;
  image: ImageSourcePropType;
  summary: string;
  paragraphs: string[];
};

export type RegionFact = {
  id: string;
  name: string;
  subtitle: string;
  continent: string;
  emoji: string;
  latitude: number;
  longitude: number;
  fact: string;
};

export type QuizQuestion = {
  id: string;
  question: string;
  answer: boolean;
};

export type Wallpaper = {
  id: string;
  title: string;
  cost: number;
  image: ImageSourcePropType;
};
