import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { getCategorySummaries, MOCK_STORAGE } from '@/features/scanner/mockData';
import { Box, Text } from '@/theme/restyle';
import { CategoryCard } from '@/ui/components/CategoryCard';
import { StorageBar } from '@/ui/components/StorageBar';

export default function HomeScreen() {
  const summaries = getCategorySummaries();

  return (
    <Box flex={1} backgroundColor="background">
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Box gap="one" paddingTop="three">
            <Text variant="title" style={styles.title}>
              App Cleaner
            </Text>
            <Text variant="small" color="textSecondary">
              Libera espacio y respalda antes de borrar.
            </Text>
          </Box>

          <Box backgroundColor="backgroundElement" borderRadius="four" padding="four" marginTop="four">
            <StorageBar
              totalBytes={MOCK_STORAGE.totalBytes}
              beforeBytes={MOCK_STORAGE.usedBeforeBytes}
              afterBytes={MOCK_STORAGE.usedAfterBytes}
            />
          </Box>

          <Text variant="smallBold" marginTop="four" marginBottom="one">
            Categorías
          </Text>
          <Box flexDirection="row" flexWrap="wrap" gap="three">
            {summaries.map((summary) => (
              <CategoryCard key={summary.id} summary={summary} />
            ))}
          </Box>
        </ScrollView>
      </SafeAreaView>
    </Box>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.four,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
  },
  title: {
    fontSize: 34,
    lineHeight: 40,
  },
});
