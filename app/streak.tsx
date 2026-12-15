import { FireIcon } from '@hugeicons-pro/core-solid-rounded';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, useColorScheme, View } from 'react-native';

import { ModalToolbar } from '@/components/modal-toolbar';
import { palette } from '@/constants/colors';
import { fonts } from '@/constants/fonts';
import { useMarkInteractive } from '@/hooks/use-mark-interactive';
import { useDerivedStats, useSessionRecords } from '@/hooks/use-session-history';
import { useNow } from '@/hooks/use-now';
import { formatDayRange, formatMonth } from '@/lib/format';
import {
  DAILY_GOAL_MINUTES,
  dailyMinutes,
  longestStreakRange,
  totals,
  type DayMinutes,
} from '@/lib/stats';

const FLAME = '#FF9500';
/** Weeks in the calendar grid, one column each. 12 columns of 7 fits a phone
 * without scrolling sideways. */
const WEEKS = 12;
const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

const THEME = {
  light: {
    secondary: '#77777E',
    divider: 'rgba(17,17,20,0.10)',
    empty: 'rgba(17,17,20,0.06)',
  },
  dark: {
    secondary: '#9E9EA6',
    divider: 'rgba(255,255,255,0.12)',
    empty: 'rgba(255,255,255,0.08)',
  },
} as const;

/** Cell fill: unpractised, practised below the daily goal, or goal met. Three
 * steps only — a continuous ramp reads as noise at this cell size. */
function cellColor(day: DayMinutes, empty: string): string {
  if (day.minutes <= 0) return empty;
  return day.metGoal ? FLAME : 'rgba(255,149,0,0.38)';
}

function Card({ children }: { children: React.ReactNode }) {
  const colors = useColorScheme() === 'dark' ? palette.dark : palette.light;
  return <View style={[styles.card, { backgroundColor: colors.card }]}>{children}</View>;
}

function StatRow({
  label,
  value,
  caption,
  last,
}: {
  label: string;
  value: string;
  caption?: string;
  last?: boolean;
}) {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = palette[scheme];
  const theme = THEME[scheme];

  return (
    <View style={[styles.statRow, !last && { borderBottomColor: theme.divider }, !last && styles.statRowBorder]}>
      <View style={styles.statLabels}>
        <Text style={[styles.statLabel, { color: colors.foreground }]}>{label}</Text>
        {caption ? (
          <Text style={[styles.statCaption, { color: theme.secondary }]}>{caption}</Text>
        ) : null}
      </View>
      <Text style={[styles.statValue, { color: colors.foreground }]}>{value}</Text>
    </View>
  );
}

/**
 * Streak detail modal, opened from the header's flame capsule.
 *
 * Every figure is derived from real history — with nothing recorded the counts
 * read 0 and the calendar is all empty cells, rather than showing sample data.
 */
export default function StreakScreen() {
  useMarkInteractive();

  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  const colors = palette[scheme];
  const theme = THEME[scheme];

  const now = useNow();
  const records = useSessionRecords();
  const { streak } = useDerivedStats();

  // The grid is weekday-aligned: the last column is the current (possibly
  // partial) week, so the first column starts on the Sunday `WEEKS - 1` weeks
  // back. `dailyMinutes` counts back from today, so the span it needs is that
  // Sunday through today inclusive.
  const { weeks, practicedDays, totalMinutes, longest } = useMemo(() => {
    const span = (WEEKS - 1) * 7 + new Date(now).getDay() + 1;
    const days = dailyMinutes(records, span, now);

    const columns: DayMinutes[][] = [];
    for (let i = 0; i < days.length; i += 7) columns.push(days.slice(i, i + 7));

    const t = totals(records);
    return {
      weeks: columns,
      practicedDays: days.filter((d) => d.minutes > 0).length,
      totalMinutes: Math.round(t.minutes),
      longest: longestStreakRange(records),
    };
  }, [records, now]);

  const monthLabel = weeks.length
    ? `${formatMonth(weeks[0][0].ms)} – ${formatMonth(now)}`
    : '';

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <Card>
          <View style={styles.hero}>
            <HugeiconsIcon icon={FireIcon} size={44} color={FLAME} />
            <Text style={[styles.heroValue, { color: colors.foreground }]}>{streak}</Text>
            <Text style={[styles.heroLabel, { color: theme.secondary }]}>day streak</Text>
            <Text style={[styles.heroCaption, { color: theme.secondary }]}>
              {streak === 0
                ? 'Practice today to start a streak.'
                : 'Practice today to keep it going.'}
            </Text>
          </View>
        </Card>

        <Card>
          <View style={styles.calendarHeader}>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>Last 12 weeks</Text>
            <Text style={[styles.statCaption, { color: theme.secondary }]}>{monthLabel}</Text>
          </View>

          <View style={styles.grid}>
            {/* Weekday gutter, aligned to the cell rows beside it. */}
            <View style={styles.gutter}>
              {WEEKDAYS.map((d, i) => (
                <Text key={i} style={[styles.gutterLabel, { color: theme.secondary }]}>
                  {d}
                </Text>
              ))}
            </View>
            <View style={styles.columns}>
              {weeks.map((week, wi) => (
                <View key={wi} style={styles.column}>
                  {Array.from({ length: 7 }, (_, di) => {
                    const day = week[di];
                    // The current week's future days have no cell at all —
                    // an empty square there would read as "missed".
                    if (!day) return <View key={di} style={styles.cellSpacer} />;
                    return (
                      <View
                        key={di}
                        style={[styles.cell, { backgroundColor: cellColor(day, theme.empty) }]}
                      />
                    );
                  })}
                </View>
              ))}
            </View>
          </View>

          <View style={styles.legend}>
            <View style={[styles.legendDot, { backgroundColor: theme.empty }]} />
            <Text style={[styles.legendLabel, { color: theme.secondary }]}>None</Text>
            <View style={[styles.legendDot, { backgroundColor: 'rgba(255,149,0,0.38)' }]} />
            <Text style={[styles.legendLabel, { color: theme.secondary }]}>Practiced</Text>
            <View style={[styles.legendDot, { backgroundColor: FLAME }]} />
            <Text style={[styles.legendLabel, { color: theme.secondary }]}>
              {DAILY_GOAL_MINUTES}m goal
            </Text>
          </View>
        </Card>

        <Card>
          <StatRow
            label="Longest streak"
            value={longest ? `${longest.length}` : '0'}
            caption={longest ? formatDayRange(longest.startMs, longest.endMs) : 'No sessions yet'}
          />
          <StatRow
            label="Days practiced"
            value={`${practicedDays}`}
            caption="In the last 12 weeks"
          />
          <StatRow label="Total minutes" value={`${totalMinutes}`} caption="All time" last />
        </Card>
      </ScrollView>

      <ModalToolbar title="Streak" />
    </>
  );
}

const CELL = 15;
const CELL_GAP = 4;

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 48,
    gap: 14,
  },
  card: {
    padding: 18,
    borderRadius: 26,
    borderCurve: 'continuous',
  },
  hero: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  heroValue: {
    fontSize: 64,
    fontFamily: fonts.bold,
    letterSpacing: -2,
    fontVariant: ['tabular-nums'],
    marginTop: 6,
  },
  heroLabel: {
    fontSize: 15,
    fontFamily: fonts.medium,
    marginTop: -4,
  },
  heroCaption: {
    fontSize: 13,
    fontFamily: fonts.regular,
    marginTop: 10,
  },
  calendarHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 17,
    fontFamily: fonts.semibold,
    letterSpacing: -0.2,
  },
  grid: {
    flexDirection: 'row',
    gap: 8,
  },
  gutter: {
    gap: CELL_GAP,
  },
  gutterLabel: {
    width: 12,
    height: CELL,
    lineHeight: CELL,
    textAlign: 'center',
    fontSize: 10,
    fontFamily: fonts.medium,
  },
  columns: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  column: {
    gap: CELL_GAP,
  },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: 4,
    borderCurve: 'continuous',
  },
  cellSpacer: {
    width: CELL,
    height: CELL,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
    borderCurve: 'continuous',
  },
  legendLabel: {
    fontSize: 12,
    fontFamily: fonts.medium,
    marginRight: 8,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  statRowBorder: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  statLabels: {
    flex: 1,
  },
  statLabel: {
    fontSize: 16,
    fontFamily: fonts.medium,
  },
  statCaption: {
    fontSize: 13,
    fontFamily: fonts.regular,
    marginTop: 2,
  },
  statValue: {
    fontSize: 20,
    fontFamily: fonts.semibold,
    fontVariant: ['tabular-nums'],
    marginLeft: 12,
  },
});
