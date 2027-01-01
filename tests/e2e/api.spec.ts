import { expect, test } from '@playwright/test';

const PROFILE = {
  fullName: 'Asha Test',
  avatarId: 'nova',
  college: 'State Tech',
  degree: 'B.Tech CSE',
  academicYear: '2',
  skills: [{ skillId: 'python-basics', level: 'beginner' }],
  careerGoalId: 'ai-engineer',
  salaryAmbitionLpa: 18,
  preferences: {
    pace: 'steady',
    styles: ['hands-on'],
    dailyMinutes: 45,
    gamingExperience: 'some',
  },
  onboardingCompleted: true,
  updatedAt: '2026-12-31T12:00:00.000Z',
};

test.describe('API contract smoke checks', () => {
  test('health returns ok without secrets', async ({ request }) => {
    const response = await request.get('/api/health');
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.status).toBe('ok');
    expect(JSON.stringify(body)).not.toMatch(/GEMINI_API_KEY|service_role/i);
  });

  test('roadmap generates for a valid profile', async ({ request }) => {
    const response = await request.post('/api/roadmap', {
      data: { profile: PROFILE, completedMissionIds: [] },
    });
    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.roadmap.careerGoalId).toBe('ai-engineer');
    expect(['ai', 'catalog']).toContain(body.roadmap.source);
    expect(body.roadmap.skills.length).toBeGreaterThan(0);
    for (const entry of body.roadmap.skills) {
      expect(['known', 'available', 'locked']).toContain(entry.status);
    }
  });

  test('roadmap rejects an unknown career goal', async ({ request }) => {
    const response = await request.post('/api/roadmap', {
      data: { profile: { ...PROFILE, careerGoalId: 'not-a-real-career' } },
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error.code).toBe('UNKNOWN_CAREER_GOAL');
  });

  test('roadmap rejects missing fields', async ({ request }) => {
    const response = await request.post('/api/roadmap', { data: {} });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error.code).toBe('INVALID_REQUEST');
  });

  test('invalid JSON returns INVALID_JSON', async ({ request }) => {
    const response = await request.post('/api/roadmap', {
      headers: { 'content-type': 'application/json' },
      data: Buffer.from('{ this is not json'),
    });
    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error.code).toBe('INVALID_JSON');
  });

  test('AI chat either streams or reports AI_NOT_CONFIGURED', async ({ request }) => {
    const response = await request.post('/api/ai/chat', {
      data: { messages: [{ role: 'user', content: 'What should I learn first?' }], profile: null },
    });
    if (response.status() === 503) {
      const body = await response.json();
      expect(body.error.code).toBe('AI_NOT_CONFIGURED');
    } else {
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('text/event-stream');
    }
  });

  test('AI hint needs a challenge and reports setup state honestly', async ({ request }) => {
    const bad = await request.post('/api/ai/hint', { data: {} });
    expect(bad.status()).toBe(400);
    expect((await bad.json()).error.code).toBe('INVALID_REQUEST');

    const response = await request.post('/api/ai/hint', {
      data: {
        missionId: 'js-beacon-basics',
        code: 'function createPlayerTag(name, level) { return ""; }',
        hintIndex: 0,
        challenge: {
          title: 'Build a Player Tag',
          objective: 'Return the formatted tag string.',
          description: 'Return a tag like [LVL 7] NOVA.',
          language: 'javascript',
        },
      },
    });
    if (response.status() === 503) {
      expect((await response.json()).error.code).toBe('AI_NOT_CONFIGURED');
    } else {
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.hint.length).toBeGreaterThan(0);
    }
  });

  test('world generation validates the prompt', async ({ request }) => {
    const bad = await request.post('/api/game/generate', { data: { prompt: 'tiny' } });
    expect(bad.status()).toBe(400);
    expect((await bad.json()).error.code).toBe('INVALID_REQUEST');

    const response = await request.post('/api/game/generate', {
      data: { prompt: 'a crystal observatory under the aurora' },
    });
    expect([200, 502, 503]).toContain(response.status());
  });

  test('unknown API route returns 404', async ({ request }) => {
    expect((await request.get('/api/nope')).status()).toBe(404);
  });
});
