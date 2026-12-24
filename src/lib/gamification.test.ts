import { describe, expect, it } from 'vitest';
import {
  comboBonusXp,
  computeStreakWithFreeze,
  isoWeekKey,
  levelFromXp,
  weeklyChallenges,
  xpBySubject,
  xpFromActivity,
  xpThresholdForLevel,
} from './gamification';

describe('niveles y XP', () => {
  it('calcula umbrales crecientes y nivel actual', () => {
    expect(xpThresholdForLevel(1)).toBe(0);
    expect(xpThresholdForLevel(2)).toBe(100);
    expect(xpThresholdForLevel(3)).toBe(250);

    const lvl1 = levelFromXp(0);
    expect(lvl1.level).toBe(1);
    expect(lvl1.currentLevelXp).toBe(0);
    expect(lvl1.nextLevelXp).toBe(100);

    const lvl2 = levelFromXp(150);
    expect(lvl2.level).toBe(2);
    expect(lvl2.currentLevelXp).toBe(50);
    expect(lvl2.nextLevelXp).toBe(150);
  });

  it('aplica bonus por combo y tiene tope', () => {
    expect(comboBonusXp(0)).toBe(0);
    expect(comboBonusXp(1)).toBe(0);
    expect(comboBonusXp(2)).toBe(10);
    expect(comboBonusXp(4)).toBe(20);
    expect(comboBonusXp(10)).toBe(30);
  });

  it('suma XP de todas las materias usando totalCorrect', () => {
    const xp = xpFromActivity(
      {
        practiceAttempts: 2,
        physicsCorrect: 0,
        mathCorrect: 0,
        totalCorrect: 8,
        flashcardReviews: 5,
        focusSessions: 1,
        oralSessions: 1,
        conversations: 0,
      },
      2,
      1,
    );
    expect(xp).toBe(2 * 20 + 8 * 10 + 5 * 8 + 25 + 45 + 2 * 15 + 40);
  });

  it('agrupa y ordena XP por materia', () => {
    const grouped = xpBySubject([
      { subject: 'history', score: 4, questionCount: 5 },
      { subject: 'biology', score: 5, questionCount: 5 },
      { subject: 'history', score: 3, questionCount: 5 },
    ]);
    expect(grouped[0]).toEqual({ subject: 'history', xp: 110, correct: 7, questions: 10 });
    expect(grouped[1]).toEqual({ subject: 'biology', xp: 70, correct: 5, questions: 5 });
  });
});

describe('computeStreakWithFreeze', () => {
  const now = new Date(2026, 11, 23, 12, 0, 0).getTime();

  it('protege ayer automáticamente si hay freeze disponible', () => {
    const result = computeStreakWithFreeze(
      ['2026-12-21', '2026-12-20'],
      [],
      1,
      now,
    );
    expect(result.streakDays).toBe(3);
    expect(result.protectedYesterday).toBe(true);
    expect(result.remainingFreezes).toBe(0);
    expect(result.usedFreezeDates).toContain('2026-12-22');
  });

  it('rompe la racha si no hay freeze disponible', () => {
    const result = computeStreakWithFreeze(['2026-12-21'], [], 0, now);
    expect(result.streakDays).toBe(0);
    expect(result.protectedYesterday).toBe(false);
  });

  it('mantiene la racha activa si estudió hoy', () => {
    const result = computeStreakWithFreeze(
      ['2026-12-23', '2026-12-22'],
      [],
      1,
      now,
    );
    expect(result.streakDays).toBe(2);
    expect(result.activeToday).toBe(true);
    expect(result.remainingFreezes).toBe(1);
  });
});

describe('weeklyChallenges', () => {
  it('genera 3 desafíos deterministas por semana ISO', () => {
    const now = new Date(2026, 11, 23, 12, 0, 0).getTime();
    const week = isoWeekKey(now);
    const listA = weeklyChallenges(
      {
        questionsThisWeek: 35,
        flashcardsThisWeek: 25,
        subjectsPracticedThisWeek: 4,
        oralSessionsThisWeek: 2,
        microLessonsThisWeek: 2,
      },
      now,
    );
    const listB = weeklyChallenges(
      {
        questionsThisWeek: 0,
        flashcardsThisWeek: 0,
        subjectsPracticedThisWeek: 0,
        oralSessionsThisWeek: 0,
        microLessonsThisWeek: 0,
      },
      now,
    );
    expect(listA).toHaveLength(3);
    expect(listA.every((item) => item.weekKey === week && item.completed)).toBe(true);
    expect(listB.map((item) => item.id)).toEqual(listA.map((item) => item.id));
    expect(listB.every((item) => !item.completed)).toBe(true);
  });
});
