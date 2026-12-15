import {
  CrownIcon,
  Database01Icon,
  Delete02Icon,
  FireIcon,
  InformationCircleIcon,
  User03Icon,
} from '@hugeicons-pro/core-solid-rounded';
import { HugeiconsIcon } from '@hugeicons/react-native';
import Constants from 'expo-constants';
import * as Haptics from 'expo-haptics';
import { useMemo } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';

import { ModalToolbar } from '@/components/modal-toolbar';
import { palette } from '@/constants/colors';
import { fonts } from '@/constants/fonts';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';
import { useDerivedStats, useSessionRecords } from '@/hooks/use-session-history';
import { timeAgo } from '@/lib/format';
import { totals } from '@/lib/stats';
import { useNow } from '@/hooks/use-now';
import { clearHistory, getStorageStats } from '@/services/session-history';
import { getCustomPassages } from '@/services/user-passages';

const FLAME = '#FF9500';

const THEME = {
  light: {
    secondary: '#77777E',
    divider: 'rgba(17,17,20,0.10)',
    iconBed: 'rgba(17,17,20,0.06)',
    icon: '#55555C',
    destructive: '#FF3B30',
  },
  dark: {
    secondary: '#9E9EA6',
    divider: 'rgba(255,255,255,0.12)',
    iconBed: 'rgba(255,255,255,0.10)',
    icon: '#C4C4CC',
    destructive: '#FF453A',
  },
} as const;

function Card({ children }: { children: React.ReactNode }) {
  const colors = useColorScheme() === 'dark' ? palette.dark : palette.light;
  return <View style={[styles.card, { backgroundColor: colors.card }]}>{children}</View>;
}

function SectionTitle({ children }: { children: string }) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return (
    <Text style={[styles.sectionTitle, { color: THEME[scheme].secondary }]}>{children}</Text>
  );
}

/** One settings line. Without `onPress` it is a read-only readout — no press
 * affordance, so nothing looks tappable that isn't. */
function Row({
  icon,
  label,
  value,
  caption,
  onPress,
  destructive,
  last,
}: {
  icon: Parameters<typeof HugeiconsIcon>[0]['icon'];
  label: string;
  value?: string;
  caption?: string;
  onPress?: () => void;
  destructive?: boolean;
  last?: boolean;
}) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = palette[scheme];
  const theme = THEME[scheme];
  const tint = destructive ? theme.destructive : colors.foreground;

  const body = (
    <View style={[styles.row, !last && styles.rowBorder, !last && { borderBottomColor: theme.divider }]}>
      <View style={[styles.iconBed, { backgroundColor: theme.iconBed }]}>
        <HugeiconsIcon icon={icon} size={19} color={destructive ? theme.destructive : theme.icon} />
      </View>
      <View style={styles.rowLabels}>
        <Text style={[styles.rowLabel, { color: tint }]}>{label}</Text>
        {caption ? (
          <Text style={[styles.rowCaption, { color: theme.secondary }]}>{caption}</Text>
        ) : null}
      </View>
      {value ? (
        <Text style={[styles.rowValue, { color: theme.secondary }]}>{value}</Text>
      ) : null}
    </View>
  );

  if (!onPress) return body;
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.6 }}>
      {body}
    </Pressable>
  );
}

/**
 * Profile / settings sheet, opened from the header's avatar capsule.
 *
 * Everything here reflects real state: the practice totals come from the record
 * store, and the storage rows report what the store actually persisted. There
 * is deliberately no sign-in or appearance override yet — neither exists in the
 * app, and a switch that changes nothing is worse than no switch.
 */
export default function ProfileScreen() {
  useMarkInteractive();

  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = palette[scheme];
  const theme = THEME[scheme];

  const now = useNow();
  const records = useSessionRecords();
  const { streak } = useDerivedStats();

  const summary = useMemo(() => {
    const t = totals(records);
    // Read at render, not subscribed: these are diagnostics that only change
    // when a session is written, which already re-renders this screen.
    const storage = getStorageStats();
    return {
      minutes: Math.round(t.minutes),
      sessions: t.sessions,
      lastAt: storage.lastAt,
      durable: storage.durable,
      stored: storage.records,
      customPassages: getCustomPassages().length,
    };
  }, [records]);

  const version = Constants.expoConfig?.version ?? '1.0.0';

  /** Destructive and unrecoverable — history has no undo and no remote copy,
   * so it takes an explicit confirmation. */
  const confirmReset = () => {
    Haptics.selectionAsync();
    Alert.alert(
      'Reset practice history?',
      `This permanently deletes all ${summary.sessions} recorded ${
        summary.sessions === 1 ? 'session' : 'sessions'
      }, your streak, and your word progress. Custom passages are kept. This can't be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            clearHistory();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ],
    );
  };

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Card>
          <View style={styles.identity}>
            <View style={[styles.avatar, { backgroundColor: theme.iconBed }]}>
              <HugeiconsIcon icon={User03Icon} size={34} color={theme.icon} />
            </View>
            <Text style={[styles.name, { color: colors.foreground }]}>Your practice</Text>
            <Text style={[styles.nameCaption, { color: theme.secondary }]}>
              {summary.lastAt
                ? `Last session ${timeAgo(summary.lastAt, now)}`
                : 'No sessions recorded yet'}
            </Text>
          </View>

          <View style={[styles.statsStrip, { borderTopColor: theme.divider }]}>
            <View style={styles.stat}>
              <View style={styles.statValueRow}>
                <HugeiconsIcon icon={FireIcon} size={16} color={FLAME} />
                <Text style={[styles.statValue, { color: colors.foreground }]}>{streak}</Text>
              </View>
              <Text style={[styles.statLabel, { color: theme.secondary }]}>Day streak</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.divider }]} />
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {summary.sessions}
              </Text>
              <Text style={[styles.statLabel, { color: theme.secondary }]}>Sessions</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.divider }]} />
            <View style={styles.stat}>
              <Text style={[styles.statValue, { color: colors.foreground }]}>
                {summary.minutes}
              </Text>
              <Text style={[styles.statLabel, { color: theme.secondary }]}>Minutes</Text>
            </View>
          </View>
        </Card>

        <SectionTitle>Subscription</SectionTitle>
        <Card>
          {/* Read-only until RevenueCat is configured: `react-native-purchases`
              is installed but nothing calls `Purchases.configure`, so there is
              no offering to present. This row becomes the paywall entry point
              once it is wired — until then it states the plan rather than
              opening a screen that can't load. */}
          <Row
            icon={CrownIcon}
            label="Clarity Free"
            caption="Unlimited practice, all passages"
            value="Current"
            last
          />
        </Card>

        <SectionTitle>Data</SectionTitle>
        <Card>
          <Row
            icon={Database01Icon}
            label="Saved sessions"
            caption={
              summary.durable
                ? 'Stored on this device'
                : 'Storage unavailable — sessions will not persist'
            }
            value={`${summary.stored}`}
          />
          <Row
            icon={Database01Icon}
            label="Custom passages"
            caption="Passages you added yourself"
            value={`${summary.customPassages}`}
          />
          <Row
            icon={Delete02Icon}
            label="Reset practice history"
            caption="Deletes every session, streak and word stat"
            onPress={confirmReset}
            destructive
            last
          />
        </Card>

        <SectionTitle>About</SectionTitle>
        <Card>
          <Row icon={InformationCircleIcon} label="Version" value={version} last />
        </Card>
      </ScrollView>

      <ModalToolbar title="Profile" />
    </>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 48,
    gap: 10,
  },
  card: {
    paddingHorizontal: 18,
    borderRadius: 26,
    borderCurve: 'continuous',
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: fonts.medium,
    marginTop: 12,
    marginLeft: 6,
    marginBottom: 2,
  },
  identity: {
    alignItems: 'center',
    paddingTop: 22,
    paddingBottom: 18,
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  name: {
    fontSize: 21,
    fontFamily: fonts.semibold,
    letterSpacing: -0.3,
  },
  nameCaption: {
    fontSize: 13,
    fontFamily: fonts.regular,
    marginTop: 3,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingVertical: 14,
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontFamily: fonts.semibold,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 12,
    fontFamily: fonts.medium,
  },
  statDivider: {
    width: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 12,
  },
  rowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  iconBed: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabels: {
    flex: 1,
  },
  rowLabel: {
    fontSize: 16,
    fontFamily: fonts.medium,
  },
  rowCaption: {
    fontSize: 12,
    fontFamily: fonts.regular,
    marginTop: 2,
  },
  rowValue: {
    fontSize: 15,
    fontFamily: fonts.medium,
    fontVariant: ['tabular-nums'],
    marginLeft: 8,
  },
});
