import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { createComponentStyles } from '@/styles/components.styles';
import { useThemedStyles } from '@/theme/ThemeProvider';

const SKELETON_CARD_KEYS = ['s1', 's2', 's3', 's4', 's5', 's6'];

function useSkeletonPulse() {
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    opacity.set(withRepeat(withTiming(0.9, { duration: 750 }), -1, true));
  }, [opacity]);

  return useAnimatedStyle(() => ({
    opacity: opacity.get(),
  }));
}

export function CatalogueSkeleton() {
  const styles = useThemedStyles(createComponentStyles);
  const pulseStyle = useSkeletonPulse();

  return (
    <View style={styles.skeletonList}>
      {SKELETON_CARD_KEYS.map((key) => (
        <Animated.View key={key} style={[styles.skeletonCard, pulseStyle]}>
          <View style={styles.skeletonThumb} />
          <View style={styles.skeletonBody}>
            <View style={styles.skeletonLineWide} />
            <View style={styles.skeletonLineMedium} />
            <View style={styles.skeletonLineShort} />
          </View>
        </Animated.View>
      ))}
    </View>
  );
}

export function ProductDetailSkeleton() {
  const styles = useThemedStyles(createComponentStyles);
  const pulseStyle = useSkeletonPulse();

  return (
    <View style={styles.skeletonDetailContainer}>
      <Animated.View style={[styles.skeletonHero, pulseStyle]} />
      <View style={styles.skeletonDetailContent}>
        <Animated.View style={[styles.skeletonLineMedium, pulseStyle]} />
        <Animated.View style={[styles.skeletonDetailTitle, pulseStyle]} />
        <Animated.View style={[styles.skeletonDetailPrice, pulseStyle]} />
        <Animated.View style={[styles.skeletonDetailBlock, pulseStyle]} />
      </View>
    </View>
  );
}
