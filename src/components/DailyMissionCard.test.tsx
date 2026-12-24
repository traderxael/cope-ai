// @vitest-environment jsdom

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { clearAllData } from '../lib/storage';
import { DailyMissionCard } from './DailyMissionCard';

beforeEach(async () => {
  await clearAllData();
});

describe('DailyMissionCard', () => {
  it('muestra los 3 pasos y dispara los callbacks correctos', async () => {
    const user = userEvent.setup();
    const onOpenTopics = vi.fn();
    const onOpenFlashcards = vi.fn();
    const onOpenDuel = vi.fn();

    render(
      <DailyMissionCard
        onOpenTopics={onOpenTopics}
        onOpenFlashcards={onOpenFlashcards}
        onOpenDuel={onOpenDuel}
      />,
    );

    expect(await screen.findByText(/0\/3 pasos completados/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Abrir tema' }));
    expect(onOpenTopics).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Ir a flashcards' }));
    expect(onOpenFlashcards).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Empezar duelo' }));
    expect(onOpenDuel).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole('button', { name: 'Ocultar' }));
    expect(screen.getByRole('button', { name: 'Ver pasos' })).toBeInTheDocument();
  });
});
