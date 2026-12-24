import { describe, expect, it } from 'vitest';
import { buildDailyMission, DAILY_MISSION_BONUS_XP } from './dailyMission';
import { defaultGamificationState, type FlashcardDeck, type PracticeResult } from './storage';

const NOW = new Date(2026, 11, 24, 10, 0, 0).getTime();

function deckWith(dueAt: number, lastReviewedAt?: number): FlashcardDeck {
  return {
    id: 'd1',
    title: 'Mazo de prueba',
    subject: 'math',
    level: 'secundaria',
    createdAt: NOW - 10_000,
    updatedAt: NOW - 10_000,
    cards: [
      {
        id: 'c1',
        front: 'F1',
        back: 'B1',
        ease: 2.5,
        intervalDays: 1,
        repetitions: 1,
        dueAt,
        lastReviewedAt,
      },
      {
        id: 'c2',
        front: 'F2',
        back: 'B2',
        ease: 2.5,
        intervalDays: 1,
        repetitions: 1,
        dueAt,
        lastReviewedAt,
      },
      {
        id: 'c3',
        front: 'F3',
        back: 'B3',
        ease: 2.5,
        intervalDays: 1,
        repetitions: 1,
        dueAt,
        lastReviewedAt,
      },
    ],
  };
}

function practiceOn(
  completedAt: number,
  subject: PracticeResult['subject'] = 'chemistry',
  score = 2,
  questionCount = 5,
): PracticeResult {
  return {
    id: `p-${completedAt}-${subject}`,
    subject,
    level: 'secundaria',
    difficulty: 'medium',
    questionCount,
    timed: false,
    durationSeconds: 120,
    startedAt: completedAt - 120_000,
    completedAt,
    score,
    questions: [],
    answers: [],
  };
}

describe('buildDailyMission', () => {
  it('propone 3 pasos pendientes para un usuario nuevo', () => {
    const mission = buildDailyMission({
      practices: [],
      decks: [],
      gamification: defaultGamificationState(NOW),
      now: NOW,
    });
    expect(mission.steps).toHaveLength(3);
    expect(mission.completedCount).toBe(0);
    expect(mission.isComplete).toBe(false);
    expect(mission.bonusXp).toBe(DAILY_MISSION_BONUS_XP);
    expect(mission.steps[1]?.title).toContain('Crear tu primer mazo');
  });

  it('prioriza áreas débiles (< 70 %) y flashcards vencidas', () => {
    const mission = buildDailyMission({
      practices: [practiceOn(NOW - 2 * 86_400_000, 'chemistry', 2, 5)],
      decks: [deckWith(NOW - 10_000)],
      gamification: defaultGamificationState(NOW),
      now: NOW,
    });
    expect(mission.steps[0]?.subject).toBe('chemistry');
    expect(mission.steps[0]?.title).toContain('Química');
    expect(mission.steps[1]?.title).toContain('3 flashcards');
    expect(mission.steps[2]?.title).toContain('Química');
  });

  it('marca la misión completa 3/3 cuando todos los pasos se hacen hoy', () => {
    const gamification = {
      ...defaultGamificationState(NOW),
      completedMicroLessons: {
        fisica: { completedAt: NOW - 1000, bestScore: 1, attempts: 1 },
      },
    };
    const mission = buildDailyMission({
      practices: [practiceOn(NOW - 5000, 'history', 4, 5)],
      decks: [deckWith(NOW + 86_400_000, NOW - 2000)],
      gamification,
      now: NOW,
    });
    expect(mission.completedCount).toBe(3);
    expect(mission.isComplete).toBe(true);
    expect(mission.steps.every((step) => step.completed)).toBe(true);
  });
});
