import { PrismaClient, TaskStatus, TaskPriority } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const daysAgo = (n: number): Date => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};

const daysFromNow = (n: number): Date => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
};

async function main() {
  console.log('🌱  Seeding database…');

  // ── Clean up ─────────────────────────────────────────────────────────────
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // ── Demo user ─────────────────────────────────────────────────────────────
  const hashedPassword = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'demo@test.com',
      password: hashedPassword,
      name: 'Demo User',
    },
  });
  console.log(`   ✅  User created: ${user.email}`);

  // ── Project 1: GoPass Platform ────────────────────────────────────────────
  const project1 = await prisma.project.create({
    data: {
      name: 'GoPass Platform',
      description: 'Core task management platform — auth, projects, kanban board.',
      ownerId: user.id,
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: 'Implement JWT authentication',
        description: 'Register, login, refresh token endpoints with bcrypt + JWT.',
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
        projectId: project1.id,
        dueDate: daysAgo(30),
      },
      {
        title: 'Build project CRUD API',
        description: 'Create, read, update, delete projects with ownership checks.',
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
        projectId: project1.id,
        dueDate: daysAgo(20),
      },
      {
        title: 'Build tasks CRUD API',
        description: 'Task management endpoints with status transitions.',
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
        projectId: project1.id,
        dueDate: daysAgo(15),
      },
      {
        title: 'Kanban board frontend',
        description: 'Drag-and-drop kanban with optimistic updates.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
        projectId: project1.id,
        dueDate: daysFromNow(3),
      },
      {
        title: 'Dashboard metrics endpoint',
        description: 'Aggregate queries for stats, overdue tasks, recent projects.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
        projectId: project1.id,
        dueDate: daysAgo(2), // overdue!
      },
      {
        title: 'E2E test suite',
        description: 'Playwright tests covering critical user flows.',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
        projectId: project1.id,
        dueDate: daysFromNow(14),
      },
    ],
  });
  console.log(`   ✅  Project 1: ${project1.name} (6 tasks)`);

  // ── Project 2: Mobile App ─────────────────────────────────────────────────
  const project2 = await prisma.project.create({
    data: {
      name: 'Mobile App',
      description: 'React Native companion app for GoPass.',
      ownerId: user.id,
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: 'Setup React Native project',
        description: 'Initialize Expo project with TypeScript, ESLint, Prettier.',
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
        projectId: project2.id,
        dueDate: daysAgo(25),
      },
      {
        title: 'Auth screens',
        description: 'Login and registration screens with form validation.',
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
        projectId: project2.id,
        dueDate: daysAgo(18),
      },
      {
        title: 'Projects list screen',
        description: 'Paginated list of projects with pull-to-refresh.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
        projectId: project2.id,
        dueDate: daysAgo(5), // overdue!
      },
      {
        title: 'Task detail screen',
        description: 'Full task detail with inline editing.',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        projectId: project2.id,
        dueDate: daysFromNow(7),
      },
      {
        title: 'Push notifications',
        description: 'Overdue task reminders via Expo Notifications.',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
        projectId: project2.id,
        dueDate: daysFromNow(21),
      },
      {
        title: 'Offline mode',
        description: 'Cache tasks locally with React Query persistence.',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
        projectId: project2.id,
        dueDate: daysFromNow(30),
      },
      {
        title: 'App store submission',
        description: 'Prepare screenshots, metadata, and submit to App Store.',
        status: TaskStatus.TODO,
        priority: TaskPriority.LOW,
        projectId: project2.id,
        dueDate: daysAgo(1), // overdue!
      },
    ],
  });
  console.log(`   ✅  Project 2: ${project2.name} (7 tasks)`);

  // ── Project 3: DevOps & Infrastructure ───────────────────────────────────
  const project3 = await prisma.project.create({
    data: {
      name: 'DevOps & Infrastructure',
      description: 'CI/CD pipelines, monitoring, and production deployment.',
      ownerId: user.id,
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: 'Docker Compose setup',
        description: 'Multi-service compose with Postgres, backend, frontend.',
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
        projectId: project3.id,
        dueDate: daysAgo(40),
      },
      {
        title: 'GitHub Actions CI pipeline',
        description: 'Lint, type-check, and test on every PR.',
        status: TaskStatus.DONE,
        priority: TaskPriority.HIGH,
        projectId: project3.id,
        dueDate: daysAgo(35),
      },
      {
        title: 'Production Dockerfile optimization',
        description: 'Multi-stage builds for minimal image sizes.',
        status: TaskStatus.IN_PROGRESS,
        priority: TaskPriority.MEDIUM,
        projectId: project3.id,
        dueDate: daysAgo(3), // overdue!
      },
      {
        title: 'Deploy to Fly.io',
        description: 'Backend and Postgres on Fly.io with zero-downtime deploys.',
        status: TaskStatus.TODO,
        priority: TaskPriority.HIGH,
        projectId: project3.id,
        dueDate: daysFromNow(5),
      },
      {
        title: 'Set up Sentry error tracking',
        description: 'Frontend and backend error reporting with source maps.',
        status: TaskStatus.TODO,
        priority: TaskPriority.MEDIUM,
        projectId: project3.id,
        dueDate: daysFromNow(10),
      },
    ],
  });
  console.log(`   ✅  Project 3: ${project3.name} (5 tasks)`);

  console.log('\n🎉  Seed complete!');
  console.log('   Login with: demo@test.com / password123');
}

main()
  .catch((e) => {
    console.error('❌  Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
