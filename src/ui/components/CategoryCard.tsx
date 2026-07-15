import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { formatBytes } from '@/features/scanner/format';
import { CategorySummary } from '@/features/scanner/mockData';
import { Box, Text } from '@/theme/restyle';

export function CategoryCard({ summary }: { summary: CategorySummary }) {
  return (
    <Pressable
      onPress={() => router.push(`/${summary.id}`)}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
      <Box backgroundColor="backgroundElement" borderRadius="three" padding="three" gap="half">
        <Text variant="smallBold" color="textSecondary">
          {summary.title}
        </Text>
        <Text variant="subtitle" style={styles.count}>
          {summary.itemCount.toLocaleString()}
        </Text>
        <Text variant="small" color="keep">
          {formatBytes(summary.reclaimableBytes)} liberables
        </Text>
      </Box>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flexBasis: '48%',
    flexGrow: 1,
  },
  pressed: {
    opacity: 0.7,
  },
  count: {
    fontSize: 28,
    lineHeight: 34,
  },
});
