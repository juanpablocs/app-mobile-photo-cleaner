import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BottomTabInset, Spacing } from '@/constants/theme';
import { Box, Text } from '@/theme/restyle';
import { SwipeDecision, SwipeReviewCard } from '@/ui/components/SwipeReviewCard';

import { formatBytes } from './format';
import { CategoryId, MockPhotoItem, getCategoryGroups, getCategoryTitle } from './mockData';

type QueueEntry = {
  groupId: string;
  item: MockPhotoItem;
  isBest: boolean;
};

function buildQueue(categoryId: CategoryId): QueueEntry[] {
  return getCategoryGroups(categoryId).flatMap((group) =>
    group.items.map((item, index) => ({ groupId: group.id, item, isBest: index === 0 }))
  );
}

export function CategoryReviewScreen({ categoryId }: { categoryId: CategoryId }) {
  const [queue] = useState(() => buildQueue(categoryId));
  const [index, setIndex] = useState(0);
  const [keptCount, setKeptCount] = useState(0);
  const [deletedBytes, setDeletedBytes] = useState(0);

  const title = getCategoryTitle(categoryId);
  const current = queue[index];

  const remaining = queue.length - index;

  const handleDecided = (_id: string, decision: SwipeDecision) => {
    if (decision === 'keep') {
      setKeptCount((n) => n + 1);
    } else if (current) {
      setDeletedBytes((bytes) => bytes + current.item.sizeBytes);
    }
    setIndex((i) => i + 1);
  };

  const isDone = index >= queue.length;

  return (
    <Box flex={1} backgroundColor="background">
      <SafeAreaView style={{ flex: 1 }}>
        <Box
          flex={1}
          paddingHorizontal="four"
          paddingTop="three"
          gap="two"
          style={{ paddingBottom: BottomTabInset + Spacing.three }}>
          <Text variant="subtitle">{title}</Text>
          <Text variant="small" color="textSecondary">
            {isDone
              ? `Revisadas ${queue.length} fotos · ${formatBytes(deletedBytes)} liberados`
              : `${remaining} por revisar · ${keptCount} conservadas`}
          </Text>

          <Box
            flex={1}
            marginTop="three"
            borderRadius="four"
            padding="three"
            justifyContent="center"
            backgroundColor="backgroundElement">
            {isDone ? (
              <Text color="textSecondary" textAlign="center">
                No hay más fotos en esta categoría por ahora.
              </Text>
            ) : (
              <SwipeReviewCard
                key={current!.item.id}
                item={current!.item}
                isBest={current!.isBest}
                onDecided={handleDecided}
              />
            )}
          </Box>

          <Text variant="small" color="textSecondary" textAlign="center">
            Desliza a la derecha para conservar, a la izquierda para borrar.
          </Text>
        </Box>
      </SafeAreaView>
    </Box>
  );
}
