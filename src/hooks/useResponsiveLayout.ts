import {useMemo} from 'react';
import {useWindowDimensions} from 'react-native';

export function useResponsiveLayout() {
  const {width, height} = useWindowDimensions();

  return useMemo(() => {
    const narrow = width < 360;
    const short = height < 700;
    const tiny = width < 340 || height < 640;
    const scale = tiny ? 0.84 : narrow || short ? 0.92 : 1;

    return {
      width,
      height,
      narrow,
      short,
      tiny,
      scale,
      horizontal: narrow ? 14 : 18,
      sectionGap: tiny ? 12 : short ? 14 : 18,
      cardPadding: tiny ? 14 : short ? 16 : 18,
    };
  }, [height, width]);
}
