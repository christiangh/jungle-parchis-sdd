import { expect, Page, test } from '@playwright/test';
import { startGame, startScreen } from './start';

// No pull-to-refresh (HU-02, RF-003). Desktop Chromium cannot pull down like a phone, so this
// checks the rule mobile browsers follow; a real Android phone checks the gesture (CE-03).

/** Vertical overscroll behaviour of the root and the body, which decide what a pull does. */
async function overscroll(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [document.documentElement, document.body].map(
      (element) => getComputedStyle(element).overscrollBehaviorY,
    ),
  );
}

test('HU-02.2, RF-003: en la pantalla de inicio, arrastrar hacia abajo no recarga la página', async ({
  page,
}) => {
  await page.goto('/');
  await expect(startScreen(page)).toBeVisible();

  expect(await overscroll(page)).toEqual(['none', 'none']);
});

test('HU-02.1, RF-003: en la pantalla de partida, arrastrar hacia abajo no recarga la página', async ({
  page,
}) => {
  await page.goto('/');
  await startGame(page);

  expect(await overscroll(page)).toEqual(['none', 'none']);
});
