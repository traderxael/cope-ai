import { useEffect, useId, useState } from 'react';
import { Icon } from './Icon';
import {
  buildDailyMission,
  type DailyMission,
  type DailyMissionStepId,
} from '../lib/dailyMission';
import {
  getGamificationState,
  listFlashcardDecks,
  listPracticeResults,
} from '../lib/storage';

interface DailyMissionCardProps {
  onOpenTopics?: () => void;
  onOpenFlashcards?: () => void;
  onOpenDuel?: () => void;
  /** Cambia cuando se completa una práctica/flashcard/tema para refrescar el avance. */
  refreshKey?: number;
}

export function DailyMissionCard({
  onOpenTopics,
  onOpenFlashcards,
  onOpenDuel,
  refreshKey = 0,
}: DailyMissionCardProps) {
  const titleId = useId();
  const [mission, setMission] = useState<DailyMission | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      listPracticeResults(),
      listFlashcardDecks(),
      getGamificationState(),
    ])
      .then(([practices, decks, gamification]) => {
        if (cancelled) return;
        const next = buildDailyMission({ practices, decks, gamification });
        setMission(next);
        if (next.isComplete) setCollapsed(true);
      })
      .catch(() => {
        if (!cancelled) setMission(null);
      });
    return () => {
      cancelled = true;
    };
  }, [refreshKey]);

  if (!mission) return null;

  const handleStep = (stepId: DailyMissionStepId) => {
    if (stepId === 'explore') onOpenTopics?.();
    else if (stepId === 'recall') onOpenFlashcards?.();
    else onOpenDuel?.();
  };

  const percent = Math.round((mission.completedCount / mission.totalSteps) * 100);

  return (
    <section className="dailyMissionCard" aria-labelledby={titleId}>
      <div className="dailyMissionHead">
        <div>
          <p className="eyebrow">Misión de hoy · ~{mission.estimatedMinutes} min</p>
          <h3 id={titleId}>
            {mission.isComplete
              ? `¡Misión completa! +${mission.bonusXp} XP`
              : `${mission.completedCount}/${mission.totalSteps} pasos completados`}
          </h3>
        </div>
        <button
          type="button"
          className="textButton dailyMissionToggle"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-expanded={!collapsed}
        >
          {collapsed ? 'Ver pasos' : 'Ocultar'}
        </button>
      </div>

      <div
        className="progressBar dailyMissionBar"
        role="progressbar"
        aria-label="Avance de la misión de hoy"
        aria-valuemin={0}
        aria-valuemax={mission.totalSteps}
        aria-valuenow={mission.completedCount}
      >
        <span style={{ width: `${percent}%` }} />
      </div>

      {!collapsed ? (
        <ol className="dailyMissionSteps">
          {mission.steps.map((step) => (
            <li
              key={step.id}
              className={
                step.completed ? 'dailyMissionStep isCompleted' : 'dailyMissionStep'
              }
            >
              <span className="dailyMissionStepBadge" aria-hidden="true">
                {step.completed ? <Icon name="check" size={14} /> : step.order}
              </span>
              <div className="dailyMissionStepText">
                <strong>{step.title}</strong>
                <span>
                  {step.detail} · ~{step.durationMinutes} min
                </span>
              </div>
              <button
                type="button"
                className="dailyMissionCta"
                onClick={() => handleStep(step.id)}
              >
                {step.ctaLabel}
              </button>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
