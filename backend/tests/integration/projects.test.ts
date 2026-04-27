import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createTestApp } from '../helpers/createTestApp';

const prisma = new PrismaClient();
const app = createTestApp(prisma);

// ── Shared fixtures ───────────────────────────────────────────────────────────

const BASE = '/api/projects';

const userAPayload = { name: 'User A', email: 'usera@example.com', password: 'password123' };
const userBPayload = { name: 'User B', email: 'userb@example.com', password: 'password456' };

const defaultProject: { name: string; description: string | null } = {
  name: 'My Project',
  description: 'A test project',
};

// ── Helpers ───────────────────────────────────────────────────────────────────

async function registerAndLogin(payload: typeof userAPayload): Promise<string> {
  await request(app).post('/api/auth/register').send(payload);
  const res = await request(app).post('/api/auth/login').send({
    email: payload.email,
    password: payload.password,
  });
  return res.body.data.token as string;
}

function auth(token: string) {
  return { Authorization: `Bearer ${token}` };
}

async function createProject(token: string, body = defaultProject) {
  return request(app).post(BASE).set(auth(token)).send(body);
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────

beforeAll(async () => {
  await prisma.$connect();
});

beforeEach(async () => {
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

// ── GET /api/projects ─────────────────────────────────────────────────────────

describe('GET /api/projects', () => {
  it('200 — returns empty array for a new user', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await request(app).get(BASE).set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.projects).toEqual([]);
  });

  it('200 — returns only the projects owned by the authenticated user', async () => {
    const tokenA = await registerAndLogin(userAPayload);
    const tokenB = await registerAndLogin(userBPayload);

    await createProject(tokenA, { name: 'Alpha project', description: null });
    await createProject(tokenA, { name: 'Beta project', description: null });
    await createProject(tokenB, { name: 'Other project', description: null });

    const res = await request(app).get(BASE).set(auth(tokenA));

    expect(res.status).toBe(200);
    expect(res.body.data.projects).toHaveLength(2);
    expect(res.body.data.projects.every((p: { ownerId: string }) => p.ownerId !== undefined)).toBe(true);
  });

  it('401 — requires authentication', async () => {
    const res = await request(app).get(BASE);
    expect(res.status).toBe(401);
  });
});

// ── POST /api/projects ────────────────────────────────────────────────────────

describe('POST /api/projects', () => {
  it('201 — creates a project and returns it', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await createProject(token);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.project.name).toBe(defaultProject.name);
    expect(res.body.data.project.description).toBe(defaultProject.description);
    expect(res.body.data.project.id).toBeDefined();
    expect(res.body.data.project.ownerId).toBeDefined();
  });

  it('201 — creates a project without description', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await createProject(token, { name: 'No desc project', description: null });

    expect(res.status).toBe(201);
    expect(res.body.data.project.description).toBeNull();
  });

  it('400 — rejects name shorter than 3 characters', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await createProject(token, { name: 'AB', description: null });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('400 — rejects name longer than 100 characters', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await createProject(token, { name: 'A'.repeat(101), description: null });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('400 — rejects description longer than 500 characters', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await createProject(token, { name: 'Valid name', description: 'X'.repeat(501) });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('400 — rejects missing name', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await request(app).post(BASE).set(auth(token)).send({ description: 'no name' });

    expect(res.status).toBe(400);
  });

  it('401 — requires authentication', async () => {
    const res = await request(app).post(BASE).send(defaultProject);
    expect(res.status).toBe(401);
  });
});

// ── GET /api/projects/:id ─────────────────────────────────────────────────────

describe('GET /api/projects/:id', () => {
  it('200 — returns the project with tasks array', async () => {
    const token = await registerAndLogin(userAPayload);
    const created = await createProject(token);
    const { id } = created.body.data.project;

    const res = await request(app).get(`${BASE}/${id}`).set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.data.project.id).toBe(id);
    expect(Array.isArray(res.body.data.project.tasks)).toBe(true);
  });

  it('403 — user B cannot access a project owned by user A', async () => {
    const tokenA = await registerAndLogin(userAPayload);
    const tokenB = await registerAndLogin(userBPayload);
    const created = await createProject(tokenA);
    const { id } = created.body.data.project;

    const res = await request(app).get(`${BASE}/${id}`).set(auth(tokenB));

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('404 — returns 404 for non-existent project', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await request(app)
      .get(`${BASE}/00000000-0000-0000-0000-000000000000`)
      .set(auth(token));

    expect(res.status).toBe(404);
  });

  it('401 — requires authentication', async () => {
    const res = await request(app).get(`${BASE}/some-id`);
    expect(res.status).toBe(401);
  });
});

// ── PATCH /api/projects/:id ───────────────────────────────────────────────────

describe('PATCH /api/projects/:id', () => {
  it('200 — updates the project name', async () => {
    const token = await registerAndLogin(userAPayload);
    const created = await createProject(token);
    const { id } = created.body.data.project;

    const res = await request(app)
      .patch(`${BASE}/${id}`)
      .set(auth(token))
      .send({ name: 'Updated Name' });

    expect(res.status).toBe(200);
    expect(res.body.data.project.name).toBe('Updated Name');
  });

  it('200 — sets description to null', async () => {
    const token = await registerAndLogin(userAPayload);
    const created = await createProject(token);
    const { id } = created.body.data.project;

    const res = await request(app)
      .patch(`${BASE}/${id}`)
      .set(auth(token))
      .send({ description: null });

    expect(res.status).toBe(200);
    expect(res.body.data.project.description).toBeNull();
  });

  it('400 — rejects empty body (at least one field required)', async () => {
    const token = await registerAndLogin(userAPayload);
    const created = await createProject(token);
    const { id } = created.body.data.project;

    const res = await request(app).patch(`${BASE}/${id}`).set(auth(token)).send({});

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('400 — rejects name shorter than 3 characters', async () => {
    const token = await registerAndLogin(userAPayload);
    const created = await createProject(token);
    const { id } = created.body.data.project;

    const res = await request(app)
      .patch(`${BASE}/${id}`)
      .set(auth(token))
      .send({ name: 'AB' });

    expect(res.status).toBe(400);
  });

  it('403 — user B cannot update a project owned by user A', async () => {
    const tokenA = await registerAndLogin(userAPayload);
    const tokenB = await registerAndLogin(userBPayload);
    const created = await createProject(tokenA);
    const { id } = created.body.data.project;

    const res = await request(app)
      .patch(`${BASE}/${id}`)
      .set(auth(tokenB))
      .send({ name: 'Hijacked' });

    expect(res.status).toBe(403);
  });

  it('404 — returns 404 for non-existent project', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await request(app)
      .patch(`${BASE}/00000000-0000-0000-0000-000000000000`)
      .set(auth(token))
      .send({ name: 'Anything' });

    expect(res.status).toBe(404);
  });
});

// ── DELETE /api/projects/:id ──────────────────────────────────────────────────

describe('DELETE /api/projects/:id', () => {
  it('204 — deletes the project and returns no content', async () => {
    const token = await registerAndLogin(userAPayload);
    const created = await createProject(token);
    const { id } = created.body.data.project;

    const res = await request(app).delete(`${BASE}/${id}`).set(auth(token));

    expect(res.status).toBe(204);

    // Project must no longer exist
    const getRes = await request(app).get(`${BASE}/${id}`).set(auth(token));
    expect(getRes.status).toBe(404);
  });

  it('403 — user B cannot delete a project owned by user A', async () => {
    const tokenA = await registerAndLogin(userAPayload);
    const tokenB = await registerAndLogin(userBPayload);
    const created = await createProject(tokenA);
    const { id } = created.body.data.project;

    const res = await request(app).delete(`${BASE}/${id}`).set(auth(tokenB));

    expect(res.status).toBe(403);

    // Project must still exist for user A
    const getRes = await request(app).get(`${BASE}/${id}`).set(auth(tokenA));
    expect(getRes.status).toBe(200);
  });

  it('404 — returns 404 for non-existent project', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await request(app)
      .delete(`${BASE}/00000000-0000-0000-0000-000000000000`)
      .set(auth(token));

    expect(res.status).toBe(404);
  });

  it('401 — requires authentication', async () => {
    const res = await request(app).delete(`${BASE}/some-id`);
    expect(res.status).toBe(401);
  });
});
