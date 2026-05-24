import React, {useEffect, useRef} from 'react';
import {
  Animated,
  Easing,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import {images} from '../assets/images';
import {colors} from '../theme';

export function SplashScreen({onDone}: {onDone: () => void}) {
  const scale = useRef(new Animated.Value(0.96)).current;
  const opacity = useRef(new Animated.Value(0.72)).current;
  const {width, height} = useWindowDimensions();
  const imageSize = Math.min(width - 40, height * 0.42, 352);

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 1.04,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 1,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 0.96,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.78,
            duration: 1200,
            easing: Easing.inOut(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      ]),
    );
    const timer = setTimeout(onDone, 5000);

    animation.start();

    return () => {
      animation.stop();
      clearTimeout(timer);
    };
  }, [onDone, opacity, scale]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.card,
          {
            width: imageSize,
            height: imageSize,
            opacity,
            transform: [{scale}],
          },
        ]}>
        <Image source={images.loaderMarcus} style={styles.image} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  card: {
    borderRadius: 30,
    overflow: 'hidden',
    backgroundColor: colors.panel,
    shadowColor: colors.blue,
    shadowOpacity: 0.14,
    shadowRadius: 24,
    shadowOffset: {width: 0, height: 18},
    elevation: 8,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
});
