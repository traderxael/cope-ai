import { useEffect, useMemo, useState } from 'react';
import { dateOnlyFromEpochLocal } from '../../../shared/date';
import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import {
  BADGE_TIER_LABELS,
  buildBadges,
  longestStreak,
  nextBadge,
  unlockedCount,
  type Badge,
  type BadgeIcon,
  type BadgeTier,
} from '../../lib/achievements';
import {
  achievements,
  summarizePractice,
  type Achievement,
} from '../../lib/progress';
import {
  listFlashcardDecks,
  listOralExams,
  listPracticeResults,
  listConversations,
  type PracticeResult,
} from '../../lib/storage';
import {
  DAILY_GOAL_OPTIONS,
  readDailyGoal,
  readStudyLog,
  storeDailyGoal,
  streakFromDates,
  studyMinutesOn,
  studyWeek,
  type StudyLog,
} from '../../lib/studyLog';
import { BadgeArt } from './BadgeArt';
import {
  buildLearningBadges,
  deriveLearningActivity,
  type LearningBadge,
} from '../../lib/learningBadges';
import { LearningBadgeArt } from './LearningBadgeArt';
import { LearningConceptDialog } from './LearningConceptDialog';
import {
  countTodayFlashcardReviews,
  dailyChallenges,
  loadDuelStars,
  readDuelStars,
  starsFromActivity,
} from '../../lib/studyRewards';

interface BadgeDialogProps {
  open: boolean;
  onClose: () => void;
}

const TIER_ORDER: BadgeTier[] = [1, 2, 3];

const RING_RADIUS = 38;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

function activeDates(
  results: PracticeResult[],
  log: StudyLog,
): string[] {
  const dates = new Set<string>();
  for (const result of results) {
    dates.add(dateOnlyFromEpochLocal(result.completedAt));
  }
  for (const [date, minutes] of Object.entries(log)) {
    if (minutes > 0) dates.add(date);
  }
  return [...dates];
}

export function BadgeDialog({ open, onClose }: BadgeDialogProps) {
  const [results, setResults] = useState<PracticeResult[]>([]);
  const [log, setLog] = useState<StudyLog>({});
  const [goal, setGoal] = useState(30);
  const [duelStars, setDuelStars] = useState(() => readDuelStars());
  const [loading, setLoading] = useState(false);
  const [learningSources, setLearningSources] = useState({
    flashcardReviews: 0,
    oralSessions: 0,
    conversations: 0,
  });
  const [selectedConcept, setSelectedConcept] = useState<LearningBadge | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    void Promise.all([
      listPracticeResults(),
      listFlashcardDecks(),
      listOralExams(),
      listConversations(),
      loadDuelStars(),
    ])
      .then(([practice, decks, exams, conversations, storedDuelStars]) => {
        if (!cancelled) {
          setResults(practice);
          setDuelStars(storedDuelStars);
          setLearningSources({
            flashcardReviews: countTodayFlashcardReviews(decks),
            oralSessions: exams.length,
            conversations: conversations.filter(
              (conversation) => conversation.messages.length > 0,
            ).length,
          });
        }
      })
      .catch(() => {
        if (!cancelled) setResults([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    if (!cancelled) {
      setLog(readStudyLog());
      setGoal(readDailyGoal());
    }
    return () => {
      cancelled = true;
    };
  }, [open]);

  const view = useMemo(() => {
    const dates = activeDates(results, log);
    const streak = streakFromDates(dates);
    const best = Math.max(streak, longestStreak(dates));
    const badges = buildBadges(streak);
    const next = nextBadge(badges);
    const week = studyWeek(Date.now(), log);
    const minutes = studyMinutesOn(week[week.length - 1]?.date ?? '', log);
    const ratio = goal > 0 ? Math.min(1, minutes / goal) : 0;
    const missions = achievements(summarizePractice(results));
    const activity = deriveLearningActivity({
      practice: results,
      flashcardReviews: learningSources.flashcardReviews,
      oralSessions: learningSources.oralSessions,
      conversations: learningSources.conversations,
      studyLog: log,
    });
    const learning = buildLearningBadges(activity);
    const today = new Date();
    const todayQuestions = results
      .filter(
        (result) =>
          dateOnlyFromEpochLocal(result.completedAt) ===
          dateOnlyFromEpochLocal(today.getTime()),
      )
      .reduce((total, result) => total + result.questionCount, 0);
    return {
      stars: starsFromActivity(activity) + duelStars,
      challenges: dailyChallenges({
        minutes: minutes,
        questions: todayQuestions,
        flashcardReviews: learningSources.flashcardReviews,
      }),
      streak,
      best,
      badges,
      next,
      unlocked: unlockedCount(badges),
      week,
      minutes,
      ratio,
      missions,
      learning,
    };
  }, [results, log, goal, learningSources, duelStars]);

  const grouped = TIER_ORDER.map((tier) => ({
    tier,
    badges: view.badges.filter((badge) => badge.tier === tier),
  }));

  const changeGoal = (minutes: number) => {
    setGoal(minutes);
    storeDailyGoal(minutes);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Insignias"
      description="Tu progreso en órbitas: cada insignia se desbloquea con días seguidos de estudio."
      className="progressDialog badgeDialog"
    >
      {loading ? (
        <div className="studyLoading" role="status">
          <span className="spinner" aria-hidden="true" />
          Cargando insignias…
        </div>
      ) : (
        <>
          <div className="badgeHero">
            <span className="badgeHeroIcon" aria-hidden="true">
              {view.next ? (
                <BadgeArt icon={view.next.icon} />
              ) : (
                <Icon name="target" size={26} />
              )}
            </span>
            <div className="badgeHeroCopy">
              <h3>
                {view.streak === 0 ? (
                  'Empezá tu primera racha'
                ) : (
                  <>
                    Racha actual: <span className="badgeHeroStreak">{view.streak}</span>{' '}
                    día{view.streak === 1 ? '' : 's'}
                  </>
                )}
              </h3>
              <p>
                {view.next
                  ? `Próxima insignia de streak: ${view.next.label} — ${view.next.missing} día${view.next.missing === 1 ? '' : 's'} más`
                  : 'Desbloqueaste todas las insignias. ¡Impresionante!'}
              </p>
              <div className="badgeHeroStats">
                <span className="badgeStat">
                  Mejor racha <strong>{view.best}</strong>
                </span>
                <span className="badgeStat">
                  Insignias <strong>{view.unlocked}/{view.badges.length}</strong>
                </span>
                <span className="badgeStat">
                  Estrellas <strong>{view.stars}</strong>
                </span>
              </div>
            </div>
          </div>

          <section className="progressSection" aria-labelledby="badge-streak">
            <h3 id="badge-streak">Racha semanal</h3>
            <ul className="streakTrack">
              {view.week.map((day) => (
                <li key={day.date}>
                  <span
                    className={
                      day.isToday
                        ? 'streakDot isToday'
                        : day.active
                          ? 'streakDot isDone'
                          : 'streakDot'
                    }
                    title={
                      day.minutes > 0
                        ? `${day.minutes.toFixed(1)} min de estudio`
                        : 'Sin actividad'
                    }
                  >
                    {day.active ? '✓' : ''}
                  </span>
                  <span className="streakDay">{day.label}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="progressSection" aria-labelledby="badge-goal">
            <h3 id="badge-goal">Meta de estudio diaria</h3>
            <div className="goalRing">
              <svg
                className="goalRingSvg"
                viewBox="0 0 92 92"
                role="img"
                aria-label={`Meta diaria: ${view.minutes.toFixed(1)} de ${goal} minutos`}
              >
                <defs>
                  <linearGradient
                    id="astraGoalGradient"
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#6d8bff" />
                    <stop offset="60%" stopColor="#a06bff" />
                    <stop offset="100%" stopColor="#4fd8ff" />
                  </linearGradient>
                </defs>
                <circle
                  className="goalRingTrack"
                  cx="46"
                  cy="46"
                  r={RING_RADIUS}
                />
                <circle
                  className="goalRingValue"
                  cx="46"
                  cy="46"
                  r={RING_RADIUS}
                  strokeDasharray={RING_LENGTH}
                  strokeDashoffset={RING_LENGTH * (1 - view.ratio)}
                />
              </svg>
              <div className="goalRingCopy">
                <h4>
                  <span className="goalRingAmount">
                    {view.minutes.toFixed(1)}
                  </span>{' '}
                  / {goal} min
                </h4>
                <p>
                  {view.ratio >= 1
                    ? '¡Meta del día completada! Seguí así.'
                    : 'Se suma el tiempo de prácticas, sesiones de enfoque y chat activo con el tutor.'}
                </p>
                <div className="goalChipRow" role="group" aria-label="Meta diaria">
                  {DAILY_GOAL_OPTIONS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className={
                        option === goal
                          ? 'goalChip isActive'
                          : 'goalChip'
                      }
                      aria-pressed={option === goal}
                      onClick={() => changeGoal(option)}
                    >
                      {option} min
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <section className="progressSection" aria-labelledby="badge-challenges">
            <div className="badgeTier" id="badge-challenges">
              Desafíos de hoy
            </div>
            <ul className="challengeList">
              {view.challenges.map((challenge) => (
                <li
                  key={challenge.id}
                  className={
                    challenge.completed ? 'challengeItem isDone' : 'challengeItem'
                  }
                >
                  <span className="challengeCheck" aria-hidden="true">
                    {challenge.completed ? '✓' : '○'}
                  </span>
                  <span className="challengeCopy">
                    {challenge.label}
                    <small>
                      {challenge.current}/{challenge.target}
                    </small>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="progressSection" aria-labelledby="badge-learning">
            <div className="badgeTier" id="badge-learning">
              Aprende
            </div>
            <p className="learningIntro">
              Cada insignia te enseña una idea que podés usar ya mismo. Tocala para abrirla.
            </p>
            <ul className="badgeGrid">
              {view.learning.map((badge) => (
                <LearningTile
                  badge={badge}
                  key={badge.id}
                  onOpen={() => setSelectedConcept(badge)}
                />
              ))}
            </ul>
          </section>

          <section className="progressSection" aria-labelledby="badge-missions">
            <div className="badgeTier" id="badge-missions">
              Misiones
            </div>
            <ul className="badgeGrid">
              {view.missions.map((mission) => (
                <MissionTile mission={mission} key={mission.id} />
              ))}
            </ul>
          </section>

          {grouped.map((group) => (
            <section
              className="progressSection"
              key={group.tier}
              aria-labelledby={`badge-tier-${group.tier}`}
            >
              <div className="badgeTier" id={`badge-tier-${group.tier}`}>
                {BADGE_TIER_LABELS[group.tier]}
              </div>
              <ul className="badgeGrid">
                {group.badges.map((badge) => (
                  <BadgeTile badge={badge} key={badge.id} />
                ))}
              </ul>
            </section>
          ))}
        </>
      )}
      <LearningConceptDialog
        badge={selectedConcept}
        open={Boolean(selectedConcept)}
        onClose={() => setSelectedConcept(null)}
      />
    </Dialog>
  );
}

function BadgeTile({ badge }: { badge: Badge }) {
  return (
    <li
      className={
        badge.unlocked ? 'badgeTile isUnlocked' : 'badgeTile isLocked'
      }
    >
      <span className="badgeArt" aria-hidden="true">
        <BadgeArt icon={badge.icon} />
        {badge.unlocked ? null : (
          <span className="badgeLock">
            <Icon name="shield" size={13} />
          </span>
        )}
      </span>
      <h4>{badge.label}</h4>
      <p>{badge.description}</p>
      <span className="srOnly">
        {badge.unlocked
          ? 'Desbloqueada'
          : `Bloqueada. Faltan ${badge.missing} días de racha.`}
      </span>
    </li>
  );
}

function LearningTile({
  badge,
  onOpen,
}: {
  badge: LearningBadge;
  onOpen: () => void;
}) {
  const percent = Math.round(badge.progress * 100);
  return (
    <li>
      <button
        type="button"
        className={
          badge.unlocked ? 'badgeTile badgeTileButton isUnlocked' : 'badgeTile badgeTileButton isLocked'
        }
        onClick={onOpen}
        aria-label={`${badge.label}. ${badge.unlocked ? 'Desbloqueada' : `${badge.current} de ${badge.target}`}`}
      >
        <span className="badgeArt" aria-hidden="true">
          <LearningBadgeArt icon={badge.icon} />
        </span>
        <h4>{badge.label}</h4>
        <div
          className="missionProgress"
          role="progressbar"
          aria-label={`Avance de ${badge.label}`}
          aria-valuemin={0}
          aria-valuemax={badge.target}
          aria-valuenow={badge.current}
        >
          <div className="missionProgressFill" style={{ width: `${percent}%` }} />
        </div>
        <div className="missionMeta">
          <span className="missionCount">
            {badge.current}/{badge.target}
          </span>
          <span className="missionPct">{percent}%</span>
        </div>
      </button>
    </li>
  );
}

const MISSION_ICONS: Record<string, BadgeIcon> = {
  first: 'rocket',
  streak3: 'comet',
  ten: 'asteroid',
  sharp: 'supernova',
};

function MissionTile({ mission }: { mission: Achievement }) {
  const percent = Math.round(mission.progress * 100);
  return (
    <li
      className={
        mission.unlocked ? 'badgeTile isUnlocked' : 'badgeTile isLocked'
      }
    >
      <span className="badgeArt" aria-hidden="true">
        <BadgeArt icon={MISSION_ICONS[mission.id] ?? 'rocket'} />
        {mission.unlocked ? null : (
          <span className="badgeLock">
            <Icon name="shield" size={13} />
          </span>
        )}
      </span>
      <h4>{mission.label}</h4>
      <p>{mission.description}</p>
      <div
        className="missionProgress"
        role="progressbar"
        aria-label={`Avance de ${mission.label}`}
        aria-valuemin={0}
        aria-valuemax={mission.target}
        aria-valuenow={mission.current}
      >
        <div className="missionProgressFill" style={{ width: `${percent}%` }} />
      </div>
      <div className="missionMeta">
        <span className="missionCount">
          {mission.current}/{mission.target}
        </span>
        <span className="missionPct">{percent}%</span>
      </div>
      <span className="srOnly">
        {mission.unlocked
          ? 'Completada'
          : `En progreso: ${mission.current} de ${mission.target}.`}
      </span>
    </li>
  );
}
