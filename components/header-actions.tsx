import { FireIcon, User03Icon } from '@hugeicons-pro/core-solid-rounded';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { GlassContainer, GlassView } from 'expo-glass-effect';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, useColorScheme } from 'react-native';

import { palette } from '@/constants/colors';
import { fonts } from '@/constants/fonts';

const STREAK_FLAME = '#FF9500';

/** The screen-header trailing capsules shared by Home, Practice and Analytics:
 * streak flame + count (opens the streak calendar), and the profile avatar
 * (opens settings). GlassContainer lets the capsules merge fluidly when they
 * get close.
 *
 * Each Pressable wraps its GlassView rather than sitting inside it: the native
 * glass view hosts its children in its own content view and does not deliver
 * those touches to RN's responder system, so an inner Pressable never fires.
 * This is the same arrangement the passage cards and the daily-goal CTA use. */
export function HeaderActions({ streak }: { streak: number }) {
  const dark = useColorScheme() === 'dark';
  const colors = dark ? palette.dark : palette.light;

  const open = (href: '/streak' | '/profile') => () => {
    Haptics.selectionAsync();
    router.push(href);
  };

  return (
    <GlassContainer spacing={8} style={styles.row}>
      <Pressable
        onPress={open('/streak')}
        accessibilityRole="button"
        accessibilityLabel={`${streak} day streak`}
        hitSlop={6}>
        <GlassView isInteractive style={styles.streak}>
          <HugeiconsIcon icon={FireIcon} size={24} color={STREAK_FLAME} />
          <Text style={[styles.streakCount, { color: colors.foreground }]}>{streak}</Text>
        </GlassView>
      </Pressable>
      <Pressable
        onPress={open('/profile')}
        accessibilityRole="button"
        accessibilityLabel="Profile and settings"
        hitSlop={6}>
        <GlassView isInteractive style={styles.avatar}>
          <HugeiconsIcon icon={User03Icon} size={24} color={dark ? '#8E8E93' : '#98989E'} />
        </GlassView>
      </Pressable>
    </GlassContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 8,
    paddingRight: 14,
    paddingVertical: 8,
    borderRadius: 50,
    borderCurve: 'continuous',
  },
  streakCount: {
    fontSize: 16,
    fontFamily: fonts.medium,
  },
  avatar: {
    padding: 8,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
