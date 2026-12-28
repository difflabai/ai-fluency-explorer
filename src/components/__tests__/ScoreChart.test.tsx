import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ScoreChart from '../ScoreChart';

describe('ScoreChart', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it.each([
    { width: 200, ticks: ['0', '50', '100'] },
    { width: 400, ticks: ['0', '25', '50', '75', '100'] },
  ])('fits the score scale into a $width px card', async ({ width, ticks }) => {
    // jsdom has no layout. Let the real Recharts container measure a fixed box.
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe() {}
        disconnect() {}
      }
    );
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(width);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(288);

    render(
      <ScoreChart
        categoryScores={[
          {
            categoryId: '1',
            categoryName: 'Prompt Engineering',
            score: 9,
            totalQuestions: 10,
            percentage: 90,
          },
        ]}
      />
    );

    await screen.findByText('Prompting');
    expect(screen.getAllByText(/^\d+$/).map((tick) => tick.textContent)).toEqual(ticks);
    expect(screen.getByText('Your Score (%)')).toBeTruthy();
  });
});
