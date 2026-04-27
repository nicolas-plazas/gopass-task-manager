import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createTestApp } from '../helpers/createTestApp';

const prisma = new PrismaClient();
const app = createTestApp(prisma);

const BASE = '/api/dashboard/metrics';

const userPayload = { name: 'Dashboard User', email: 'dashboard@example.com', password: 'password123' };

async function registerAndLogin(payload: typeof userPayload): Promise<string> {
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

// ── GET /api/dashboard/metrics ────────────────────────────────────────────────

describe('GET /api/dashboard/metrics', () => {
  it('200 — returns zeros for a user with no projects', async () => {
    const token = await registerAndLogin(userPayload);

    const res = await request(app).get(BASE).set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const metrics = res.body.data;
    expect(metrics.totalProjects).toBe(0);
    expect(metrics.totalTasks).toBe(0);
    expect(metrics.tasksByStatus).toEqual({ TODO: 0, IN_PROGRESS: 0, DONE: 0, CANCELLED: 0 });
    expect(metrics.tasksByPriority).toEqual({ LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 });
    expect(metrics.recentProjects).toEqual([]);
    expect(metrics.overdueTasks).toEqual([]);
  });

  it('200 — returns correct structure with real data', async () => {
    const token = await registerAndLogin(userPayload);

    // Create two projects
    const p1 = await request(app)
      .post('/api/projects')
      .set(auth(token))
      .send({ name: 'Project Alpha', description: null });
    const p2 = await request(app)
      .post('/api/projects')
      .set(auth(token))
      .send({ name: 'Project Beta', description: null });

    const projectId1 = p1.body.data.project.id as string;
    const projectId2 = p2.body.data.project.id as string;

    // Create tasks in project 1: 1 TODO, 1 IN_PROGRESS, 1 DONE
    await request(app)
      .post(`/api/projects/${projectId1}/tasks`)
      .set(auth(token))
      .send({ title: 'Task A', status: 'TODO', priority: 'HIGH' });
    await request(app)
      .post(`/api/projects/${projectId1}/tasks`)
      .set(auth(token))
      .send({ title: 'Task B', status: 'IN_PROGRESS', priority: 'MEDIUM' });
    await request(app)
      .post(`/api/projects/${projectId1}/tasks`)
      .set(auth(token))
      .send({ title: 'Task C', status: 'DONE', priority: 'LOW' });

    // Create 1 TODO task in project 2
    await request(app)
      .post(`/api/projects/${projectId2}/tasks`)
      .set(auth(token))
      .send({ title: 'Task D', status: 'TODO', priority: 'HIGH' });

    const res = await request(app).get(BASE).set(auth(token));

    expect(res.status).toBe(200);
    const metrics = res.body.data;

    expect(metrics.totalProjects).toBe(2);
    expect(metrics.totalTasks).toBe(4);
    expect(metrics.tasksByStatus).toEqual({ TODO: 2, IN_PROGRESS: 1, DONE: 1, CANCELLED: 0 });
    expect(metrics.tasksByPriority).toEqual({ LOW: 1, MEDIUM: 1, HIGH: 2, URGENT: 0 });
    expect(metrics.recentProjects).toHaveLength(2);
    expect(metrics.recentProjects[0]).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      taskCount: expect.any(Number),
      completionRate: expect.any(Number),
    });
  });

  it('200 — recentProjects completionRate reflects DONE tasks correctly', async () => {
    const token = await registerAndLogin(userPayload);

    const p = await request(app)
      .post('/api/projects')
      .set(auth(token))
      .send({ name: 'Half Done', description: null });
    const projectId = p.body.data.project.id as string;

    // 2 DONE out of 4 tasks → 50% completion
    for (const status of ['DONE', 'DONE', 'TODO', 'IN_PROGRESS'] as const) {
      await request(app)
        .post(`/api/projects/${projectId}/tasks`)
        .set(auth(token))
        .send({ title: `Task ${status}`, status, priority: 'LOW' });
    }

    const res = await request(app).get(BASE).set(auth(token));

    expect(res.status).toBe(200);
    const project = res.body.data.recentProjects[0];
    expect(project.taskCount).toBe(4);
    expect(project.completionRate).toBe(50);
  });

  it('200 — overdueTasks includes tasks with dueDate in the past and status != DONE', async () => {
    const token = await registerAndLogin(userPayload);

    const p = await request(app)
      .post('/api/projects')
      .set(auth(token))
      .send({ name: 'Overdue Project', description: null });
    const projectId = p.body.data.project.id as string;

    const pastDate = new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(); // yesterday

    // Create overdue TODO task directly in DB (API may not expose dueDate)
    await prisma.task.create({
      data: {
        id: '11111111-1111-1111-1111-111111111111',
        title: 'Overdue task',
        status: 'TODO',
        priority: 'HIGH',
        projectId,
        dueDate: new Date(pastDate),
      },
    });

    // Create DONE task with past dueDate — should NOT appear
    await prisma.task.create({
      data: {
        id: '22222222-2222-2222-2222-222222222222',
        title: 'Done past task',
        status: 'DONE',
        priority: 'LOW',
        projectId,
        dueDate: new Date(pastDate),
      },
    });

    const res = await request(app).get(BASE).set(auth(token));

    expect(res.status).toBe(200);
    const { overdueTasks } = res.body.data;
    expect(overdueTasks).toHaveLength(1);
    expect(overdueTasks[0]).toMatchObject({
      id: '11111111-1111-1111-1111-111111111111',
      title: 'Overdue task',
      projectName: 'Overdue Project',
    });
    expect(overdueTasks[0].dueDate).toBeDefined();
  });

  it('401 — requires authentication', async () => {
    const res = await request(app).get(BASE);
    expect(res.status).toBe(401);
  });

  it('200 — only returns data for the authenticated user, not other users', async () => {
    const tokenA = await registerAndLogin(userPayload);
    const tokenB = await registerAndLogin({
      name: 'User B',
      email: 'userb@example.com',
      password: 'password456',
    });

    // User B creates a project with tasks
    const p = await request(app)
      .post('/api/projects')
      .set(auth(tokenB))
      .send({ name: "User B's project", description: null });
    await request(app)
      .post(`/api/projects/${p.body.data.project.id}/tasks`)
      .set(auth(tokenB))
      .send({ title: 'B task', status: 'TODO', priority: 'LOW' });

    // User A should see zeros
    const res = await request(app).get(BASE).set(auth(tokenA));

    expect(res.status).toBe(200);
    expect(res.body.data.totalProjects).toBe(0);
    expect(res.body.data.totalTasks).toBe(0);
  });
});
