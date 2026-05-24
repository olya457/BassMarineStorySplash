import {images} from '../assets/images';
import {Wallpaper} from '../types';

export const wallpapers: Wallpaper[] = [
  {
    id: 'reef-green',
    title: 'Emerald Reef',
    cost: 5,
    image: images.wallpaperReefGreen,
  },
  {
    id: 'reef-yellow',
    title: 'Golden School',
    cost: 7,
    image: images.wallpaperReefYellow,
  },
  {
    id: 'reef-blue',
    title: 'Blue Current',
    cost: 8,
    image: images.wallpaperReefBlue,
  },
  {
    id: 'ocean-swirl',
    title: 'Ocean Swirl',
    cost: 6,
    image: images.wallpaperOceanSwirl,
  },
  {
    id: 'coral-bright',
    title: 'Coral Bloom',
    cost: 9,
    image: images.wallpaperCoralBright,
  },
  {
    id: 'aquarium-kelp',
    title: 'Kelp Garden',
    cost: 10,
    image: images.wallpaperAquariumKelp,
  },
  {
    id: 'reef-reflection',
    title: 'Glass Reef',
    cost: 12,
    image: images.wallpaperReefReflection,
  },
];
