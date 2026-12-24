/**
 * Selector de "Misión de hoy": cadena guiada de 3 pasos cortos (5–10 min)
 * derivada del progreso real guardado en el dispositivo.
 */

import { dateOnlyFromEpochLocal } from '../../shared/date';
import type { Subject } from '../../shared/schemas/common';
import { SUBJECT_LABELS } from '../../shared/types';
import { findWeakAreas, summarizePractice } from './progress';
import type {
  FlashcardDeck,
  GamificationState,
  PracticeResult,
} from './storage';
import { TOPICS, type Topic } from './topics';

export const DAILY_MISSION_BONUS_XP = 50;

export type DailyMissionStepId = 'explore' | 'recall' | 'check';

export interface DailyMissionStep {
  id: DailyMissionStepId;
  order: 1 | 2 | 3;
  title: string;
  detail: string;
  durationMinutes: number;
  completed: boolean;
  ctaLabel: string;
  subject?: Subject;
  topicId?: string;
}

export interface DailyMission {
  dateKey: string;
  steps: DailyMissionStep[];
  completedCount: number;
  totalSteps: number;
  isComplete: boolean;
  bonusXp: number;
  estimatedMinutes: number;
}

export interface DailyMissionInput {
  practices: PracticeResult[];
  decks: FlashcardDeck[];
  gamification: GamificationState;
  now?: number;
}

function pickNextTopic(
  gamification: GamificationState,
  dateKey: string,
): Topic {
  const uncompleted = TOPICS.filter(
    (topic) => !gamification.completedMicroLessons[topic.id],
  );
  const pool = uncompleted.length > 0 ? uncompleted : TOPICS;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return pool[hash % pool.length]!;
}

function countDueFlashcards(decks: FlashcardDeck[], now: number): number {
  return decks.reduce(
    (sum, deck) =>
      sum + deck.cards.filter((card) => (card.dueAt ?? 0) <= now).length,
    0,
  );
}

function countTodayFlashcardReviews(
  decks: FlashcardDeck[],
  today: string,
): number {
  return decks.reduce(
    (sum, deck) =>
      sum +
      deck.cards.filter(
        (card) =>
          typeof card.lastReviewedAt === 'number' &&
          dateOnlyFromEpochLocal(card.lastReviewedAt) === today,
      ).length,
    0,
  );
}

export function buildDailyMission(input: DailyMissionInput): DailyMission {
  const now = input.now ?? Date.now();
  const dateKey = dateOnlyFromEpochLocal(now);

  const summary = summarizePractice(input.practices);
  const weakAreas = findWeakAreas(summary);
  const topWeak = weakAreas[0];
  const suggestedTopic = pickNextTopic(input.gamification, dateKey);

  // Paso 1: Explorar / Repasar (micro-lección completada hoy o tema débil).
  const microLessonDoneToday = Object.values(
    input.gamification.completedMicroLessons,
  ).some((entry) => dateOnlyFromEpochLocal(entry.completedAt) === dateKey);

  const exploreStep: DailyMissionStep = {
    id: 'explore',
    order: 1,
    title: topWeak
      ? `Reforzar ${SUBJECT_LABELS[topWeak.subject]}`
      : `Explorar: ${suggestedTopic.label}`,
    detail: topWeak
      ? `Tu precisión está en ${Math.round(topWeak.accuracy * 100)}%. Repasá un concepto clave.`
      : 'Abrí una micro-lección visual e interactiva en Temas.',
    durationMinutes: 3,
    completed: microLessonDoneToday,
    ctaLabel: microLessonDoneToday ? 'Ver temas' : 'Abrir tema',
    subject: topWeak?.subject,
    topicId: suggestedTopic.id,
  };

  // Paso 2: Recordar (flashcards vencidas o mazo nuevo).
  const dueCards = countDueFlashcards(input.decks, now);
  const reviewedToday = countTodayFlashcardReviews(input.decks, dateKey);
  const recallCompleted = reviewedToday >= 3 || (input.decks.length > 0 && dueCards === 0 && reviewedToday > 0);

  const recallStep: DailyMissionStep = {
    id: 'recall',
    order: 2,
    title:
      dueCards > 0
        ? `Repasar ${Math.min(dueCards, 5)} flashcard${Math.min(dueCards, 5) === 1 ? '' : 's'}`
        : input.decks.length === 0
          ? 'Crear tu primer mazo'
          : 'Repasar flashcards del día',
    detail:
      reviewedToday > 0
        ? `Ya repasaste ${reviewedToday} hoy.`
        : dueCards > 0
          ? `Tenés ${dueCards} tarjeta${dueCards === 1 ? '' : 's'} pendiente${dueCards === 1 ? '' : 's'}.`
          : 'Usá repetición espaciada para fijar lo aprendido.',
    durationMinutes: 2,
    completed: recallCompleted,
    ctaLabel: recallCompleted ? 'Seguir repasando' : 'Ir a flashcards',
  };

  // Paso 3: Comprobar (mini-práctica o duelo hoy).
  const practicesToday = input.practices.filter(
    (result) => dateOnlyFromEpochLocal(result.completedAt) === dateKey,
  );
  const checkCompleted = practicesToday.length > 0;

  const checkStep: DailyMissionStep = {
    id: 'check',
    order: 3,
    title: topWeak
      ? `Duelo rápido de ${SUBJECT_LABELS[topWeak.subject]}`
      : 'Duelo o práctica de 5 preguntas',
    detail: checkCompleted
      ? `Completaste ${practicesToday.length} práctica${practicesToday.length === 1 ? '' : 's'} hoy.`
      : '5 preguntas ágiles contra el reloj para cerrar la misión.',
    durationMinutes: 3,
    completed: checkCompleted,
    ctaLabel: checkCompleted ? 'Jugar otro duelo' : 'Empezar duelo',
    subject: topWeak?.subject,
  };

  const steps = [exploreStep, recallStep, checkStep];
  const completedCount = steps.filter((step) => step.completed).length;

  return {
    dateKey,
    steps,
    completedCount,
    totalSteps: steps.length,
    isComplete: completedCount === steps.length,
    bonusXp: DAILY_MISSION_BONUS_XP,
    estimatedMinutes: steps.reduce((sum, step) => sum + step.durationMinutes, 0),
  };
}
