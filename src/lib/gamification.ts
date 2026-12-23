/**
 * Motor unificado de gamificación local para Cope AI:
 * XP por todas las materias, niveles, combos, racha protegida (freeze)
 * y desafíos semanales rotativos.
 */

import { dateOnlyFromEpochLocal } from '../../shared/date';
import type { Subject } from '../../shared/schemas/common';
import type { LearningActivity } from './learningBadges';

export const MAX_STREAK_FREEZES = 2;

export interface LevelInfo {
  level: number;
  title: string;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progress: number;
}

const LEVEL_TITLES = [
  'Cadete',
  'Explorador',
  'Navegante',
  'Piloto',
  'Astrónomo',
  'Comandante',
  'Especialista',
  'Maestro de Órbita',
  'Leyenda Estelar',
];

/** Umbral acumulado de XP necesario para alcanzar un nivel (crecimiento suave). */
export function xpThresholdForLevel(level: number): number {
  const safeLevel = Math.max(1, Math.floor(level));
  let total = 0;
  for (let current = 1; current < safeLevel; current += 1) {
    total += 100 + (current - 1) * 50;
  }
  return total;
}

export function levelFromXp(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(Number.isFinite(totalXp) ? totalXp : 0));
  let level = 1;
  while (safeXp >= xpThresholdForLevel(level + 1)) {
    level += 1;
  }
  const floor = xpThresholdForLevel(level);
  const ceil = xpThresholdForLevel(level + 1);
  const currentLevelXp = safeXp - floor;
  const nextLevelXp = ceil - floor;
  const title =
    LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] ?? 'Leyenda Estelar';
  return {
    level,
    title,
    totalXp: safeXp,
    currentLevelXp,
    nextLevelXp,
    progress: nextLevelXp > 0 ? Math.min(1, currentLevelXp / nextLevelXp) : 1,
  };
}

/** Bonus de XP por racha de aciertos consecutivos en práctica o duelo. */
export function comboBonusXp(consecutiveCorrect: number): number {
  const streak = Math.max(0, Math.floor(consecutiveCorrect));
  if (streak < 2) return 0;
  return Math.min(streak * 5, 30);
}

/** XP total derivado de toda la actividad (incluyendo las 14 materias). */
export function xpFromActivity(
  activity: LearningActivity,
  duelStars = 0,
  microLessonsCompleted = 0,
): number {
  const correct =
    typeof activity.totalCorrect === 'number' && Number.isFinite(activity.totalCorrect)
      ? Math.max(0, activity.totalCorrect)
      : activity.physicsCorrect + activity.mathCorrect;

  const safeDuelStars = Math.max(0, Math.floor(duelStars));
  const safeMicroLessons = Math.max(0, Math.floor(microLessonsCompleted));

  return (
    activity.practiceAttempts * 20 +
    correct * 10 +
    activity.flashcardReviews * 8 +
    activity.focusSessions * 25 +
    activity.oralSessions * 45 +
    safeDuelStars * 15 +
    safeMicroLessons * 40
  );
}

export interface SubjectXpEntry {
  subject: Subject;
  xp: number;
  correct: number;
  questions: number;
}

/** Suma XP por cada materia practicada usando los resultados reales. */
export function xpBySubject(
  results: Array<{ subject: Subject; score: number; questionCount: number }>,
): SubjectXpEntry[] {
  const map = new Map<Subject, SubjectXpEntry>();
  for (const result of results) {
    const prev = map.get(result.subject) ?? {
      subject: result.subject,
      xp: 0,
      correct: 0,
      questions: 0,
    };
    const score = Number.isFinite(result.score) ? Math.max(0, result.score) : 0;
    const questions = Number.isFinite(result.questionCount)
      ? Math.max(0, result.questionCount)
      : 0;
    prev.correct += score;
    prev.questions += questions;
    prev.xp += 20 + score * 10;
    map.set(result.subject, prev);
  }
  return Array.from(map.values()).sort((a, b) => b.xp - a.xp);
}

export interface StreakWithFreezeResult {
  streakDays: number;
  usedFreezeDates: string[];
  remainingFreezes: number;
  activeToday: boolean;
  protectedYesterday: boolean;
}

function addDays(dateKey: string, delta: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y ?? 2026, (m ?? 1) - 1, (d ?? 1) + delta);
  return dateOnlyFromEpochLocal(dt.getTime());
}

/**
 * Calcula la racha considerando protectores (freeze) disponibles.
 * Un freeze cubre automáticamente un único día perdido sin romper la racha.
 */
export function computeStreakWithFreeze(
  studyDates: string[],
  existingFrozenDates: string[],
  availableFreezes: number,
  now = Date.now(),
): StreakWithFreezeResult {
  const studied = new Set(studyDates);
  const alreadyFrozen = new Set(existingFrozenDates);
  const today = dateOnlyFromEpochLocal(now);
  const yesterday = addDays(today, -1);

  let remaining = Math.max(0, Math.min(MAX_STREAK_FREEZES, Math.floor(availableFreezes)));
  const usedFreezeDates = [...alreadyFrozen];
  const activeToday = studied.has(today);
  let cursor = activeToday ? today : yesterday;
  let protectedYesterday = false;

  // Si tampoco estudió ayer, no se puede mantener la racha salvo que ayer estuviera protegido
  // o exista un protector disponible y sí haya estudiado antes de ayer.
  if (!activeToday && !studied.has(yesterday)) {
    const dayBefore = addDays(yesterday, -1);
    if (alreadyFrozen.has(yesterday) && studied.has(dayBefore)) {
      protectedYesterday = true;
    } else if (remaining > 0 && studied.has(dayBefore)) {
      remaining -= 1;
      usedFreezeDates.push(yesterday);
      alreadyFrozen.add(yesterday);
      protectedYesterday = true;
    } else {
      return {
        streakDays: 0,
        usedFreezeDates,
        remainingFreezes: remaining,
        activeToday: false,
        protectedYesterday: false,
      };
    }
  }

  let streakDays = 0;
  for (let guard = 0; guard < 366; guard += 1) {
    if (studied.has(cursor) || alreadyFrozen.has(cursor)) {
      streakDays += 1;
      cursor = addDays(cursor, -1);
      continue;
    }
    const prev = addDays(cursor, -1);
    if (remaining > 0 && studied.has(prev)) {
      remaining -= 1;
      usedFreezeDates.push(cursor);
      alreadyFrozen.add(cursor);
      streakDays += 1;
      cursor = prev;
      continue;
    }
    break;
  }

  return {
    streakDays,
    usedFreezeDates,
    remainingFreezes: remaining,
    activeToday,
    protectedYesterday,
  };
}

/** Clave determinista de semana ISO local (ej. 2026-W52). */
export function isoWeekKey(now = Date.now()): string {
  const date = new Date(now);
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = utc.getUTCDay() || 7;
  utc.setUTCDate(utc.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(utc.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((utc.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${utc.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export interface WeeklyChallengeInput {
  questionsThisWeek: number;
  flashcardsThisWeek: number;
  subjectsPracticedThisWeek: number;
  oralSessionsThisWeek: number;
  microLessonsThisWeek: number;
}

export interface WeeklyChallenge {
  id: string;
  weekKey: string;
  label: string;
  current: number;
  target: number;
  xpReward: number;
  completed: boolean;
}

interface WeeklyChallengeDef {
  id: string;
  label: string;
  target: number;
  xpReward: number;
  read: (input: WeeklyChallengeInput) => number;
}

const WEEKLY_POOL: WeeklyChallengeDef[] = [
  {
    id: 'weekly-questions-30',
    label: 'Responder 30 preguntas esta semana',
    target: 30,
    xpReward: 120,
    read: (input) => input.questionsThisWeek,
  },
  {
    id: 'weekly-flashcards-20',
    label: 'Repasar 20 flashcards esta semana',
    target: 20,
    xpReward: 100,
    read: (input) => input.flashcardsThisWeek,
  },
  {
    id: 'weekly-subjects-3',
    label: 'Practicar 3 materias distintas',
    target: 3,
    xpReward: 140,
    read: (input) => input.subjectsPracticedThisWeek,
  },
  {
    id: 'weekly-oral-2',
    label: 'Completar 2 exámenes orales',
    target: 2,
    xpReward: 150,
    read: (input) => input.oralSessionsThisWeek,
  },
  {
    id: 'weekly-lessons-2',
    label: 'Completar 2 micro-lecciones',
    target: 2,
    xpReward: 130,
    read: (input) => input.microLessonsThisWeek,
  },
];

function hashString(text: string): number {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/** Selecciona 3 desafíos semanales deterministas para la semana ISO actual. */
export function weeklyChallenges(
  input: WeeklyChallengeInput,
  now = Date.now(),
): WeeklyChallenge[] {
  const weekKey = isoWeekKey(now);
  const start = hashString(weekKey) % WEEKLY_POOL.length;
  const selected: WeeklyChallengeDef[] = [];
  for (let i = 0; i < 3; i += 1) {
    selected.push(WEEKLY_POOL[(start + i) % WEEKLY_POOL.length]!);
  }
  return selected.map((def) => {
    const current = Math.max(0, Math.floor(def.read(input)));
    return {
      id: def.id,
      weekKey,
      label: def.label,
      current,
      target: def.target,
      xpReward: def.xpReward,
      completed: current >= def.target,
    };
  });
}
