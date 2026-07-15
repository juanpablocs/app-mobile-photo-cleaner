import { createBox, createTheme, createText } from '@shopify/restyle';
import { Platform } from 'react-native';

import { Colors, Fonts, Spacing } from '@/constants/theme';

const linkColor = '#3c87f7';

function buildTheme(scheme: 'light' | 'dark') {
  const palette = Colors[scheme];

  return createTheme({
    colors: {
      ...palette,
      link: linkColor,
    },
    spacing: Spacing,
    // Same numeric scale as spacing (a "three" border radius reads the same as a "three"
    // padding), plus "round" for fully-pilled corners.
    borderRadii: {
      ...Spacing,
      round: 999,
    },
    textVariants: {
      defaults: {
        fontSize: 16,
        lineHeight: 24,
        fontWeight: 500,
        color: 'text',
      },
      title: {
        fontSize: 48,
        lineHeight: 52,
        fontWeight: 600,
        color: 'text',
      },
      subtitle: {
        fontSize: 32,
        lineHeight: 44,
        fontWeight: 600,
        color: 'text',
      },
      small: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: 500,
        color: 'text',
      },
      smallBold: {
        fontSize: 14,
        lineHeight: 20,
        fontWeight: 700,
        color: 'text',
      },
      link: {
        fontSize: 14,
        lineHeight: 30,
        color: 'text',
      },
      linkPrimary: {
        fontSize: 14,
        lineHeight: 30,
        color: 'link',
      },
      code: {
        fontFamily: Fonts.mono,
        fontSize: 12,
        fontWeight: Platform.select({ android: 700 }) ?? 500,
        color: 'text',
      },
    },
  });
}

export const lightTheme = buildTheme('light');
export const darkTheme = buildTheme('dark');

export type Theme = typeof lightTheme;

export const Box = createBox<Theme>();
export const Text = createText<Theme>();
