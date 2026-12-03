import { Dialog, expect, Page, test } from '@playwright/test';
import { fixDice, roll } from './dice';
import { startGame, startScreen } from './start';

// Yellow beats green in the initial roll and rolls a 5, which takes a piece out.
const EXIT = [4, 2, 5];

const TEAMS = ['yellow', 'blue', 'red', 'green'];

function ghost(page: Page) {
  return page.locator('[data-ghost]');
}

/** Centre of every piece on the board, by piece. */
async function pieces(page: Page): Promise<Record<string, string>> {
  return page.locator('[data-piece]').evaluateAll((groups) =>
    Object.fromEntries(
      groups.map((group) => {
        const rim = group.querySelector('[data-part="rim"]')!;
        return [
          group.getAttribute('data-piece'),
          `${rim.getAttribute('cx')},${rim.getAttribute('cy')}`,
        ];
      }),
    ),
  );
}

/**
 * Tries to close the page and stays when the browser asks, checking that it asked exactly once
 * with its own dialog. Playwright only runs `beforeunload` on close when asked to.
 */
async function closeAndStay(page: Page): Promise<void> {
  const shown: string[] = [];
  const stay = (dialog: Dialog) => {
    shown.push(dialog.type());
    void dialog.dismiss();
  };
  page.on('dialog', stay);
  await page.close({ runBeforeUnload: true });
  await expect.poll(() => shown).toEqual(['beforeunload']);
  page.off('dialog', stay);
}

test('HU-01, CE-01: en la partida, salir pide confirmación; quedarse la deja igual y salir vuelve a la pantalla de inicio', async ({
  page,
}) => {
  await fixDice(page, EXIT);
  await page.goto('/');
  await startGame(page, ['yellow', 'green']);
  await roll(page, EXIT.length);
  await page.locator('[data-touch]').first().click();
  await expect(ghost(page)).toBeVisible();
  const title = await page.locator('jp-turn-banner [data-title]').textContent();
  const before = await pieces(page);

  // HU-01.1, HU-01.2, RNF-002: the browser's own dialog; staying keeps the game and the selection.
  await closeAndStay(page);
  expect(page.isClosed()).toBe(false);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('jp-turn-banner [data-title]')).toHaveText(title!);
  await expect(ghost(page)).toBeVisible();
  expect(await pieces(page)).toEqual(before);

  // HU-01.1, HU-01.3: reloading asks too, and leaving shows the start screen with the four teams
  // switched on.
  const asked = page.waitForEvent('dialog');
  const reload = page.reload();
  const dialog = await asked;
  expect(dialog.type()).toBe('beforeunload');
  await dialog.accept();
  await reload;
  const screen = startScreen(page);
  await expect(screen).toBeVisible();
  for (const team of TEAMS) {
    await expect(screen.locator(`[data-team="${team}"]`)).toHaveAttribute('aria-pressed', 'true');
  }
});

test('HU-01.5, CE-01: en la pantalla de inicio, tras tocarla, salir pide confirmación', async ({
  page,
}) => {
  await page.goto('/');
  const screen = startScreen(page);
  const yellow = screen.locator('[data-team="yellow"]');
  // Browsers only ask once the page has been touched.
  await yellow.click();
  await yellow.click();
  await expect(yellow).toHaveAttribute('aria-pressed', 'true');

  await closeAndStay(page);
  expect(page.isClosed()).toBe(false);
  await expect(screen).toBeVisible();
});
