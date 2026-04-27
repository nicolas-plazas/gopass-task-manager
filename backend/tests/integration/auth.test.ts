import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createTestApp } from '../helpers/createTestApp';

const prisma = new PrismaClient();
const app = createTestApp(prisma);

// ── Helpers ───────────────────────────────────────────────────────────────────

const BASE = '/api/auth';

const validUser = {
  name: 'Test User',
  email: 'test@example.com',
  password: 'password123',
};

async function registerUser(overrides: Partial<typeof validUser> = {}) {
  return request(app)
    .post(`${BASE}/register`)
    .send({ ...validUser, ...overrides });
}

async function loginUser(email = validUser.email, password = validUser.password) {
  return request(app).post(`${BASE}/login`).send({ email, password });
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────

beforeAll(async () => {
  await prisma.$connect();
});

beforeEach(async () => {
  // Clean tables in dependency order (tasks → projects → users)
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

// ── POST /register ────────────────────────────────────────────────────────────

describe('POST /api/auth/register', () => {
  it('201 — registers a new user and returns user without password', async () => {
    const res = await registerUser();

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const { user } = res.body.data;
    expect(user.email).toBe(validUser.email);
    expect(user.name).toBe(validUser.name);
    expect(user.id).toBeDefined();
    expect(user.password).toBeUndefined();
  });

  it('409 — rejects duplicate email', async () => {
    await registerUser();
    const res = await registerUser();

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/ya en uso/i);
  });

  it('400 — rejects invalid email format', async () => {
    const res = await registerUser({ email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('400 — rejects password shorter than 8 chars', async () => {
    const res = await registerUser({ password: 'short' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('400 — rejects missing required fields', async () => {
    const res = await request(app).post(`${BASE}/register`).send({ email: validUser.email });

    expect(res.status).toBe(400);
    expect(res.body.errors).toBeDefined();
  });
});

// ── POST /login ───────────────────────────────────────────────────────────────

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await registerUser();
  });

  it('200 — returns user and JWT token on valid credentials', async () => {
    const res = await loginUser();

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const { user, token } = res.body.data;
    expect(token).toBeDefined();
    expect(typeof token).toBe('string');
    expect(user.email).toBe(validUser.email);
    expect(user.password).toBeUndefined();
  });

  it('401 — rejects wrong password', async () => {
    const res = await loginUser(validUser.email, 'wrongpassword');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('401 — rejects non-existent email', async () => {
    const res = await loginUser('nobody@example.com', validUser.password);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('400 — rejects missing credentials', async () => {
    const res = await request(app).post(`${BASE}/login`).send({});

    expect(res.status).toBe(400);
  });
});

// ── GET /me ───────────────────────────────────────────────────────────────────

describe('GET /api/auth/me', () => {
  let token: string;

  beforeEach(async () => {
    await registerUser();
    const loginRes = await loginUser();
    token = loginRes.body.data.token as string;
  });

  it('200 — returns the authenticated user', async () => {
    const res = await request(app)
      .get(`${BASE}/me`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const { user } = res.body.data;
    expect(user.email).toBe(validUser.email);
    expect(user.password).toBeUndefined();
  });

  it('401 — rejects request without token', async () => {
    const res = await request(app).get(`${BASE}/me`);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('401 — rejects malformed token', async () => {
    const res = await request(app)
      .get(`${BASE}/me`)
      .set('Authorization', 'Bearer not.a.valid.token');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('401 — rejects Bearer prefix without token', async () => {
    const res = await request(app)
      .get(`${BASE}/me`)
      .set('Authorization', 'Bearer ');

    expect(res.status).toBe(401);
  });
});
