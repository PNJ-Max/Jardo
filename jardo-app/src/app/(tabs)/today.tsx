import { router } from 'expo-router';
import { useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';

import { useDueTasks } from '@/api/queries';
import { useForecast } from '@/api/weather-queries';
import type { GardenTask } from '@/api/types';
import {
  longDay,
  MonthAhead,
  OverdueSection,
  SpaceGroups,
  TodaySky,
  useTaskRow,
  WeekStrip,
  type RenderTask,
  type Water,
} from '@/components/today';
import { Button, Empty, ErrorView, Loading, screenStyles, SectionTitle } from '@/components/ui';
import { FrostNote, SkyWeather } from '@/components/weather';
import { systemClock } from '@/data/clock';
import { addDays, type DateOnly } from '@/domain/dates';
import { usePullToRefresh } from '@/lib/refresh';
import { bySpace, comingThisMonth, dueToday, overdueTasks, skyPhrase, tasksOn, weekDays } from '@/lib/today';
import { useToday } from '@/lib/use-today';
import { frostNote, isSunny, rainNote, todayWeather } from '@/lib/weather';
import { createStyles } from '@/theme';

/**
 * Tout ce qui est à faire au jardin, toutes catégories, sur les trente prochains jours : le ciel du
 * jour, la semaine, les retards à part, le jour choisi par espace, puis le calendrier du mois.
 */
export default function TodayScreen() {
  const { data, error, isPending, refetch } = useDueTasks('Month');
  const refresh = usePullToRefresh(refetch);
  const { row, waterAll, watering } = useTaskRow();
  const styles = useStyles();
  const today = useToday();
  // Null : aujourd'hui, quel que soit le jour. Un jour choisi qui n'est plus à venir le redevient.
  const [chosen, setChosen] = useState<DateOnly | null>(null);
  const selected = chosen !== null && chosen > today ? chosen : today;
  const select = (date: DateOnly) => setChosen(date === today ? null : date);
  const forecast = useForecast();

  if (isPending) return <Loading />;
  if (error) return <ErrorView error={error} onRetry={refetch} />;

  const overdue = overdueTasks(data);
  const coming = comingThisMonth(data, today);
  const weather = forecast && todayWeather(forecast, systemClock);
  const frost = forecast && frostNote(forecast, systemClock);

  return (
    <ScrollView
      style={screenStyles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl {...refresh} />}>
      <TodaySky
        date={today}
        phrase={skyPhrase(data, today)}
        weather={weather && <SkyWeather weather={weather} />}
        sunny={!weather || isSunny(weather.kind)}
      />
      <View style={styles.body}>
        <WeekStrip days={weekDays(data, today)} selected={selected} onSelect={select} forecast={forecast?.days} />
        {frost && <FrostNote text={frost} />}
        {overdue.length > 0 && <OverdueSection tasks={overdue} row={row} />}
        {selected === today ? (
          <TodayTasks
            tasks={data}
            today={today}
            nothingLate={overdue.length === 0}
            row={row}
            water={{ due: data, onWaterAll: waterAll, busy: watering }}
            rainNote={forecast && rainNote(forecast, systemClock)}
          />
        ) : (
          <DayTasks tasks={tasksOn(data, selected)} date={selected} today={today} row={row} />
        )}
        {coming.length > 0 && <MonthAhead tasks={coming} row={row} />}
      </View>
    </ScrollView>
  );
}

type DayProps = { tasks: GardenTask[]; today: DateOnly; row: RenderTask };

/** Aujourd'hui, par espace ; rien à faire du tout : on le dit, puis ce qui vient demain. */
function TodayTasks({
  tasks,
  today,
  nothingLate,
  row,
  water,
  rainNote,
}: DayProps & { nothingLate: boolean; water: Water; rainNote: string | null }) {
  const styles = useStyles();
  const due = dueToday(tasks);
  const tomorrow = tasksOn(tasks, addDays(today, 1));

  if (due.length > 0) {
    return (
      <View style={styles.section}>
        <SectionTitle count={due.length}>Aujourd&apos;hui</SectionTitle>
        <SpaceGroups groups={bySpace(due)} row={row} water={water} rainNote={rainNote} />
      </View>
    );
  }
  if (!nothingLate) return null;

  return (
    <>
      <NothingToday />
      {tomorrow.length > 0 && (
        <View style={styles.section}>
          <SectionTitle count={tomorrow.length}>Demain</SectionTitle>
          <SpaceGroups groups={bySpace(tomorrow)} row={row} />
        </View>
      )}
    </>
  );
}

/** Un autre jour de la semaine : ce qui est prévu, à faire en avance si l'on veut. */
function DayTasks({ tasks, date, today, row }: DayProps & { date: DateOnly }) {
  const styles = useStyles();

  return (
    <View style={styles.section}>
      <SectionTitle count={tasks.length}>{date === addDays(today, 1) ? 'Demain' : longDay(date)}</SectionTitle>
      {tasks.length === 0 ? (
        <Text style={styles.hint}>Rien de prévu ce jour-là.</Text>
      ) : (
        <>
          <Text style={styles.hint}>Prévu ce jour-là, faisable dès maintenant.</Text>
          <SpaceGroups groups={bySpace(tasks)} row={row} />
        </>
      )}
    </View>
  );
}

function NothingToday() {
  return (
    <Empty
      title="Rien à faire aujourd'hui"
      hint="Le jardin se repose. Les rappels se programment depuis la fiche d'un espace ou d'une plante.">
      <Button title="Ouvrir le jardin" variant="secondary" onPress={() => router.push('/')} />
    </Empty>
  );
}

const useStyles = createStyles(({ colors, typography, spacing }) => ({
  content: { paddingBottom: 96 },
  body: { paddingHorizontal: spacing.md, gap: spacing.md },
  section: { gap: spacing.sm },
  hint: { ...typography.body, color: colors.textMuted },
}));
