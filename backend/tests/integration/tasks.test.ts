import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { createTestApp } from '../helpers/createTestApp';

const prisma = new PrismaClient();
const app = createTestApp(prisma);

// ── Shared fixtures ───────────────────────────────────────────────────────────

const TASKS_BASE = '/api/tasks';

const userAPayload = { name: 'User A', email: 'usera-tasks@example.com', password: 'password123' };
const userBPayload = { name: 'User B', email: 'userb-tasks@example.com', password: 'password456' };

const defaultProject = { name: 'Task Project', description: 'A project for tasks' };
const defaultTask = { title: 'My Task', description: 'Task description', priority: 'HIGH' };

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
  const res = await request(app).post('/api/projects').set(auth(token)).send(body);
  return res.body.data.project as { id: string };
}

async function createTask(token: string, projectId: string, body = defaultTask) {
  return request(app)
    .post(`/api/projects/${projectId}/tasks`)
    .set(auth(token))
    .send(body);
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

// ── POST /api/projects/:projectId/tasks ───────────────────────────────────────

describe('POST /api/projects/:projectId/tasks', () => {
  it('201 — creates a task in the project', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);

    const res = await createTask(token, project.id);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.task).toMatchObject({
      title: defaultTask.title,
      description: defaultTask.description,
      priority: 'HIGH',
      status: 'TODO',
      projectId: project.id,
    });
    expect(res.body.data.task.id).toBeDefined();
  });

  it('201 — defaults status to TODO and priority to MEDIUM when not provided', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);

    const res = await createTask(token, project.id, { title: 'Minimal Task' } as typeof defaultTask);

    expect(res.status).toBe(201);
    expect(res.body.data.task.status).toBe('TODO');
    expect(res.body.data.task.priority).toBe('MEDIUM');
  });

  it('400 — rejects empty title', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);

    const res = await createTask(token, project.id, { ...defaultTask, title: '' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('401 — rejects unauthenticated request', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);

    const res = await request(app)
      .post(`/api/projects/${project.id}/tasks`)
      .send(defaultTask);

    expect(res.status).toBe(401);
  });

  it('403 — user B cannot create task in user A project', async () => {
    const tokenA = await registerAndLogin(userAPayload);
    const tokenB = await registerAndLogin(userBPayload);
    const project = await createProject(tokenA);

    const res = await createTask(tokenB, project.id);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('404 — returns 404 for non-existent project', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await createTask(token, '00000000-0000-0000-0000-000000000000');

    expect(res.status).toBe(404);
  });
});

// ── GET /api/projects/:projectId/tasks ────────────────────────────────────────

describe('GET /api/projects/:projectId/tasks', () => {
  it('200 — returns empty array for a new project', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);

    const res = await request(app)
      .get(`/api/projects/${project.id}/tasks`)
      .set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.data.tasks).toEqual([]);
  });

  it('200 — returns all tasks in the project', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    await createTask(token, project.id, { title: 'Task One', priority: 'LOW' } as typeof defaultTask);
    await createTask(token, project.id, { title: 'Task Two', priority: 'HIGH' } as typeof defaultTask);

    const res = await request(app)
      .get(`/api/projects/${project.id}/tasks`)
      .set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.data.tasks).toHaveLength(2);
  });

  it('200 — filters tasks by status', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id, { title: 'Todo Task', priority: 'LOW' } as typeof defaultTask);
    const taskId = taskRes.body.data.task.id as string;

    // move one task to IN_PROGRESS via reorder
    await request(app)
      .patch(`${TASKS_BASE}/${taskId}/reorder`)
      .set(auth(token))
      .send({ status: 'IN_PROGRESS' });

    await createTask(token, project.id, { title: 'Another Todo', priority: 'MEDIUM' } as typeof defaultTask);

    const res = await request(app)
      .get(`/api/projects/${project.id}/tasks?status=TODO`)
      .set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.data.tasks).toHaveLength(1);
    expect(res.body.data.tasks[0].title).toBe('Another Todo');
  });

  it('200 — filters tasks by priority', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    await createTask(token, project.id, { title: 'Low Task', priority: 'LOW' } as typeof defaultTask);
    await createTask(token, project.id, { title: 'High Task', priority: 'HIGH' } as typeof defaultTask);
    await createTask(token, project.id, { title: 'High Task 2', priority: 'HIGH' } as typeof defaultTask);

    const res = await request(app)
      .get(`/api/projects/${project.id}/tasks?priority=HIGH`)
      .set(auth(token));

    expect(res.status).toBe(200);
    expect(res.body.data.tasks).toHaveLength(2);
    res.body.data.tasks.forEach((t: { priority: string }) => expect(t.priority).toBe('HIGH'));
  });

  it('400 — rejects invalid status filter', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);

    const res = await request(app)
      .get(`/api/projects/${project.id}/tasks?status=INVALID`)
      .set(auth(token));

    expect(res.status).toBe(400);
  });

  it('401 — rejects unauthenticated request', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);

    const res = await request(app).get(`/api/projects/${project.id}/tasks`);

    expect(res.status).toBe(401);
  });

  it('403 — user B cannot list tasks in user A project', async () => {
    const tokenA = await registerAndLogin(userAPayload);
    const tokenB = await registerAndLogin(userBPayload);
    const project = await createProject(tokenA);

    const res = await request(app)
      .get(`/api/projects/${project.id}/tasks`)
      .set(auth(tokenB));

    expect(res.status).toBe(403);
  });
});

// ── PATCH /api/tasks/:id ──────────────────────────────────────────────────────

describe('PATCH /api/tasks/:id', () => {
  it('200 — updates task title', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}`)
      .set(auth(token))
      .send({ title: 'Updated Title' });

    expect(res.status).toBe(200);
    expect(res.body.data.task.title).toBe('Updated Title');
  });

  it('200 — updates multiple fields at once', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}`)
      .set(auth(token))
      .send({ title: 'New Title', status: 'IN_PROGRESS', priority: 'LOW' });

    expect(res.status).toBe(200);
    expect(res.body.data.task).toMatchObject({
      title: 'New Title',
      status: 'IN_PROGRESS',
      priority: 'LOW',
    });
  });

  it('400 — rejects empty body', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}`)
      .set(auth(token))
      .send({});

    expect(res.status).toBe(400);
  });

  it('400 — rejects invalid status value', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}`)
      .set(auth(token))
      .send({ status: 'INVALID' });

    expect(res.status).toBe(400);
  });

  it('401 — rejects unauthenticated request', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}`)
      .send({ title: 'Updated' });

    expect(res.status).toBe(401);
  });

  it('403 — user B cannot update task in user A project', async () => {
    const tokenA = await registerAndLogin(userAPayload);
    const tokenB = await registerAndLogin(userBPayload);
    const project = await createProject(tokenA);
    const taskRes = await createTask(tokenA, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}`)
      .set(auth(tokenB))
      .send({ title: 'Hijacked' });

    expect(res.status).toBe(403);
  });

  it('404 — returns 404 for non-existent task', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await request(app)
      .patch(`${TASKS_BASE}/00000000-0000-0000-0000-000000000000`)
      .set(auth(token))
      .send({ title: 'Whatever' });

    expect(res.status).toBe(404);
  });
});

// ── PATCH /api/tasks/:id/reorder ──────────────────────────────────────────────

describe('PATCH /api/tasks/:id/reorder', () => {
  it('200 — moves task to IN_PROGRESS', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}/reorder`)
      .set(auth(token))
      .send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(200);
    expect(res.body.data.task.status).toBe('IN_PROGRESS');
  });

  it('200 — moves task to DONE', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}/reorder`)
      .set(auth(token))
      .send({ status: 'DONE' });

    expect(res.status).toBe(200);
    expect(res.body.data.task.status).toBe('DONE');
  });

  it('400 — rejects missing status', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}/reorder`)
      .set(auth(token))
      .send({});

    expect(res.status).toBe(400);
  });

  it('403 — user B cannot reorder task in user A project', async () => {
    const tokenA = await registerAndLogin(userAPayload);
    const tokenB = await registerAndLogin(userBPayload);
    const project = await createProject(tokenA);
    const taskRes = await createTask(tokenA, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .patch(`${TASKS_BASE}/${taskId}/reorder`)
      .set(auth(tokenB))
      .send({ status: 'DONE' });

    expect(res.status).toBe(403);
  });
});

// ── DELETE /api/tasks/:id ─────────────────────────────────────────────────────

describe('DELETE /api/tasks/:id', () => {
  it('204 — deletes the task', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .delete(`${TASKS_BASE}/${taskId}`)
      .set(auth(token));

    expect(res.status).toBe(204);
  });

  it('404 — returns 404 on second delete (already gone)', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    await request(app).delete(`${TASKS_BASE}/${taskId}`).set(auth(token));

    const res = await request(app)
      .delete(`${TASKS_BASE}/${taskId}`)
      .set(auth(token));

    expect(res.status).toBe(404);
  });

  it('401 — rejects unauthenticated request', async () => {
    const token = await registerAndLogin(userAPayload);
    const project = await createProject(token);
    const taskRes = await createTask(token, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app).delete(`${TASKS_BASE}/${taskId}`);

    expect(res.status).toBe(401);
  });

  it('403 — user B cannot delete task in user A project', async () => {
    const tokenA = await registerAndLogin(userAPayload);
    const tokenB = await registerAndLogin(userBPayload);
    const project = await createProject(tokenA);
    const taskRes = await createTask(tokenA, project.id);
    const taskId = taskRes.body.data.task.id as string;

    const res = await request(app)
      .delete(`${TASKS_BASE}/${taskId}`)
      .set(auth(tokenB));

    expect(res.status).toBe(403);
  });

  it('404 — returns 404 for non-existent task', async () => {
    const token = await registerAndLogin(userAPayload);

    const res = await request(app)
      .delete(`${TASKS_BASE}/00000000-0000-0000-0000-000000000000`)
      .set(auth(token));

    expect(res.status).toBe(404);
  });
});
