import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const screenshotDir = path.resolve('docs/screenshots');
fs.mkdirSync(screenshotDir, { recursive: true });

test.describe('LearnSphere Full Student Workflow (E2E)', () => {
  test('public catalog, auth redirect, dashboard, video player, quiz, certificates, dark mode & mobile', async ({
    page,
  }) => {
    const consoleErrors = [];
    const pageErrors = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('ERR_NAME_NOT_RESOLVED') && !text.includes('fonts.g')) {
          consoleErrors.push(`${text} (${msg.location()?.url || ''})`);
        }
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Home page
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Learn Smarter/i })).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '01-home-light.png'), fullPage: false });

    // 2. Course Explorer search & filter
    await page.goto('/courses');
    await expect(page.getByRole('heading', { name: 'Explore Courses' })).toBeVisible();
    await page.getByLabel('Search courses').fill('React');
    await expect(page.getByText('React 18 & Modern Frontend Architecture')).toBeVisible();
    await page.getByLabel('Clear search').click();
    await page.screenshot({ path: path.join(screenshotDir, '02-courses.png'), fullPage: false });

    // 3. Protected route redirects unauthenticated user to /login
    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole('button', { name: /One-Click Demo/i })).toBeVisible();

    // 4. Sign in via One-Click Demo -> lands on /dashboard
    await page.getByRole('button', { name: /One-Click Demo/i }).click();
    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page.getByRole('heading', { name: 'Aarav Sharma' })).toBeVisible();
    await expect(page.getByText('Weekly Learning Activity')).toBeVisible();
    await page.waitForTimeout(600); // allow Recharts SVG animation settle
    await page.screenshot({ path: path.join(screenshotDir, '03-dashboard-light.png'), fullPage: false });

    // 5. My Learning -> verify enrolled courses & wishlist tab
    await page.goto('/my-learning');
    await expect(page.getByRole('heading', { name: 'My Learning' })).toBeVisible();
    await expect(page.getByText('4/10 lessons')).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(screenshotDir, '09-my-learning.png'), fullPage: false });
    await page.getByRole('button', { name: /^Wishlist/i }).click();
    await expect(page.getByText('TypeScript Essentials for React Developers')).toBeVisible();

    // 5b. Course Detail page screenshot
    await page.goto('/courses/react-architecture-mastery');
    await expect(page.getByRole('heading', { name: 'React 18 & Modern Frontend Architecture' })).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(screenshotDir, '10-course-detail.png'), fullPage: false });

    // 5c. Direct /learn navigation redirects cleanly to /my-learning (no 404)
    await page.goto('/learn');
    await expect(page).toHaveURL(/\/my-learning/);
    await expect(page.getByRole('heading', { name: 'My Learning' })).toBeVisible();

    // 6. Video Learning Player -> verify controls, resume banner & lesson nav
    await page.goto('/learn/react-architecture-mastery/r-4');
    await expect(page.getByText(/Lesson 4 of 10/i)).toBeVisible();
    await expect(page.getByText(/Resuming from 00:18/i)).toBeVisible();
    await expect(page.getByLabel('Playback speed')).toBeVisible();
    await page.getByLabel('Playback speed').selectOption('1.5');
    await expect(page.getByLabel('Playback speed')).toHaveValue('1.5');
    await page.screenshot({ path: path.join(screenshotDir, '04-video-player.png'), fullPage: false });

    // Navigate to next lesson and verify URL & heading update
    await page.getByRole('button', { name: /Next Lesson/i }).click();
    await expect(page).toHaveURL(/\/learn\/react-architecture-mastery\/r-5/);
    await expect(page.getByRole('heading', { name: /Avoiding Unnecessary Re-renders/i })).toBeVisible();

    // 7. Quiz Engine -> start, select answers, confirm submit, review score & persist across reload
    await page.goto('/courses/react-architecture-mastery/quiz');
    await expect(page.getByRole('button', { name: /Start Quiz/i })).toBeVisible();
    await page.getByRole('button', { name: /Start Quiz/i }).click();
    await expect(page.getByText(/Question 1 of 5/i)).toBeVisible();
    await page.getByRole('button', { name: /B\s+useReducer/i }).click();
    await page.getByRole('button', { name: /^Next$/i }).click();
    await page.getByRole('button', { name: /C\s+To cancel subscriptions/i }).click();
    await page.getByRole('button', { name: /Submit Quiz/i }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: /Submit Quiz/i }).click();
    await expect(page.getByText(/You scored 40%/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Answer Review' })).toBeVisible();
    await page.screenshot({ path: path.join(screenshotDir, '05-quiz-review.png'), fullPage: false });

    // Verify attempt persists across reload
    await page.reload();
    await expect(page.getByText(/Attempt History \(1\)/i)).toBeVisible();

    // 8. My Certificates -> verify pre-earned certificate & preview modal Escape handling
    await page.goto('/certificates');
    await expect(page.getByRole('heading', { name: 'My Certificates' })).toBeVisible();
    await expect(page.getByText('LS-2026-UI84-K7P2').first()).toBeVisible();
    await page.getByRole('button', { name: /Preview/i }).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(screenshotDir, '06-certificate-modal.png'), fullPage: false });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).not.toBeVisible();

    // 9. Analytics page charts
    await page.goto('/analytics');
    await expect(page.getByRole('heading', { name: 'Learning Analytics' })).toBeVisible();
    await expect(page.getByText('Quiz Performance (Best Score)')).toBeVisible();
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(screenshotDir, '11-analytics.png'), fullPage: false });

    // 9b. Profile page screenshot
    await page.goto('/profile');
    await expect(page.getByRole('heading', { name: 'Student Profile' })).toBeVisible();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(screenshotDir, '12-profile.png'), fullPage: false });

    // 10. Dark mode persistence across reload
    await page.goto('/settings');
    await page.getByRole('button', { name: /Dark Mode Deep navy/i }).click();
    const isDarkActive = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(isDarkActive).toBe(true);
    await page.goto('/dashboard');
    await page.reload();
    const isStillDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    expect(isStillDark).toBe(true);
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(screenshotDir, '07-dashboard-dark.png'), fullPage: false });

    // 11. Multi-breakpoint responsiveness (1440px, 1280px, 768px, 390px, 360px)
    for (const vp of [
      { width: 1440, height: 900 },
      { width: 1280, height: 800 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
      { width: 360, height: 780 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/dashboard');
      await page.waitForTimeout(300);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(overflow, `Horizontal overflow detected at ${vp.width}x${vp.height}`).toBe(false);
      if (vp.width === 390) {
        await page.screenshot({ path: path.join(screenshotDir, '08-mobile-dashboard.png'), fullPage: false });
      }
      if (vp.width === 768) {
        await page.screenshot({ path: path.join(screenshotDir, '13-tablet-dashboard.png'), fullPage: false });
      }
    }

    // 12. 404 Route
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/non-existent-route');
    await expect(page.getByText('404 Error')).toBeVisible();

    // Zero runtime or console errors
    expect(pageErrors, `Page errors: ${pageErrors.join(' | ')}`).toEqual([]);
    expect(consoleErrors, `Console errors: ${consoleErrors.join(' | ')}`).toEqual([]);
  });
});
