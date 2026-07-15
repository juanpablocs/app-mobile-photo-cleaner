import { ViewStyle } from 'react-native';

import { Box, Text } from '@/theme/restyle';

// Stands in for a real PhotoKit thumbnail until the native scanner result is wired
// into these screens — a flat color keeps the swipe/list UI legible without real assets.
const PALETTE = ['#F2994A', '#EB5757', '#2F80ED', '#9B51E0', '#27AE60', '#F2C94C', '#56CCF2', '#BB6BD9'];

export function PhotoPlaceholder({
  seed,
  label,
  style,
}: {
  seed: number;
  label?: string;
  style?: ViewStyle;
}) {
  const color = PALETTE[seed % PALETTE.length];
  return (
    <Box
      borderRadius="three"
      alignItems="center"
      justifyContent="center"
      overflow="hidden"
      style={[{ backgroundColor: color }, style]}>
      {label ? (
        <Text variant="smallBold" style={{ color: '#ffffff' }}>
          {label}
        </Text>
      ) : null}
    </Box>
  );
}
