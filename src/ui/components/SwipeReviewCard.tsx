import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { StyleSheet } from 'react-native';
import Animated, {
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { Spacing } from '@/constants/theme';
import { formatBytes } from '@/features/scanner/format';
import { MockPhotoItem } from '@/features/scanner/mockData';
import { Text } from '@/theme/restyle';

import { PhotoPlaceholder } from './PhotoPlaceholder';

const SWIPE_THRESHOLD = 120;
const OFF_SCREEN_X = 600;

export type SwipeDecision = 'keep' | 'delete';

export function SwipeReviewCard({
  item,
  isBest,
  onDecided,
}: {
  item: MockPhotoItem;
  isBest?: boolean;
  onDecided: (id: string, decision: SwipeDecision) => void;
}) {
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);

  const pan = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      rotate.value = event.translationX / 20;
    })
    .onEnd((event) => {
      if (event.translationX > SWIPE_THRESHOLD) {
        translateX.value = withSpring(OFF_SCREEN_X, {}, (finished) => {
          if (finished) runOnJS(onDecided)(item.id, 'keep');
        });
      } else if (event.translationX < -SWIPE_THRESHOLD) {
        translateX.value = withSpring(-OFF_SCREEN_X, {}, (finished) => {
          if (finished) runOnJS(onDecided)(item.id, 'delete');
        });
      } else {
        translateX.value = withSpring(0);
        rotate.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }, { rotate: `${rotate.value}deg` }],
  }));

  const keepBadgeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, SWIPE_THRESHOLD], [0, 1], 'clamp'),
  }));

  const deleteBadgeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateX.value, [0, -SWIPE_THRESHOLD], [0, 1], 'clamp'),
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.card, cardStyle]}>
        <PhotoPlaceholder seed={item.colorSeed} label={item.label} style={styles.image} />

        {isBest ? (
          <Text variant="smallBold" style={styles.bestBadge}>
            MEJOR
          </Text>
        ) : null}

        <Text variant="small" style={styles.sizeLabel}>
          {formatBytes(item.sizeBytes)}
        </Text>

        <Animated.View style={[styles.badge, styles.keepBadge, keepBadgeStyle]}>
          <Text variant="smallBold" style={styles.badgeText}>
            MANTENER
          </Text>
        </Animated.View>
        <Animated.View style={[styles.badge, styles.deleteBadge, deleteBadgeStyle]}>
          <Text variant="smallBold" style={styles.badgeText}>
            BORRAR
          </Text>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: Spacing.four,
    overflow: 'hidden',
  },
  image: {
    flex: 1,
    borderRadius: 0,
  },
  sizeLabel: {
    position: 'absolute',
    bottom: Spacing.three,
    left: Spacing.three,
    color: '#ffffff',
  },
  bestBadge: {
    position: 'absolute',
    top: Spacing.three,
    left: Spacing.three,
    color: '#ffffff',
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.half,
    borderRadius: Spacing.one,
    overflow: 'hidden',
  },
  badge: {
    position: 'absolute',
    top: Spacing.three,
    borderWidth: 3,
    borderRadius: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
  },
  keepBadge: {
    right: Spacing.three,
    borderColor: '#2FAE60',
    transform: [{ rotate: '10deg' }],
  },
  deleteBadge: {
    left: Spacing.three,
    borderColor: '#E5484D',
    transform: [{ rotate: '-10deg' }],
  },
  badgeText: {
    color: '#ffffff',
  },
});
