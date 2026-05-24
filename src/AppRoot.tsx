import React, {useCallback, useState} from 'react';
import {StatusBar} from 'react-native';
import {colors} from './theme';
import {loadJson, saveJson} from './storage/jsonStorage';
import {storageKeys} from './storage/keys';
import {SplashScreen} from './screens/SplashScreen';
import {OnboardingScreen} from './screens/OnboardingScreen';
import {AppStateProvider} from './state/AppStateContext';
import {AppNavigator} from './navigation/AppNavigator';

type AppPhase = 'splash' | 'onboarding' | 'main';

export function AppRoot() {
  const [phase, setPhase] = useState<AppPhase>('splash');

  const handleSplashDone = useCallback(async () => {
    const onboardingComplete = await loadJson(
      storageKeys.onboardingComplete,
      false,
    );
    setPhase(onboardingComplete ? 'main' : 'onboarding');
  }, []);

  const handleOnboardingDone = useCallback(async () => {
    await saveJson(storageKeys.onboardingComplete, true);
    setPhase('main');
  }, []);

  return (
    <AppStateProvider>
      <StatusBar barStyle="light-content" backgroundColor={colors.bg} />
      {phase === 'splash' ? (
        <SplashScreen onDone={handleSplashDone} />
      ) : phase === 'onboarding' ? (
        <OnboardingScreen onDone={handleOnboardingDone} />
      ) : (
        <AppNavigator />
      )}
    </AppStateProvider>
  );
}
