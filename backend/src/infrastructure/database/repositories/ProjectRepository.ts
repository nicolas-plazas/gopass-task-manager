import { PrismaClient } from '@prisma/client';
import { Project, Task, TaskStatus, TaskPriority } from '../../../domain/entities';
import { IProjectRepository, ProjectWithTasks, ProjectListItem, RecentProjectSummary } from '../../../domain/repositories';

export class ProjectRepository implements IProjectRepository {
  constructor(private readonly prisma: PrismaClient) {}

  private toEntity(r: {
    id: string;
    name: string;
    description: string | null;
    ownerId: string;
    createdAt: Date;
    updatedAt: Date;
  }): Project {
    return new Project(r.id, r.name, r.description, r.ownerId, r.createdAt, r.updatedAt);
  }

  private taskToEntity(r: {
    id: string;
    title: string;
    description: string | null;
    status: string;
    priority: string;
    projectId: string;
    assigneeId: string | null;
    dueDate: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): Task {
    return new Task(
      r.id,
      r.title,
      r.description,
      r.status as TaskStatus,
      r.priority as TaskPriority,
      r.projectId,
      r.assigneeId,
      r.dueDate,
      r.createdAt,
      r.updatedAt,
    );
  }

  async findById(id: string): Promise<Project | null> {
    const record = await this.prisma.project.findUnique({ where: { id } });
    return record ? this.toEntity(record) : null;
  }

  async findByOwner(ownerId: string): Promise<Project[]> {
    const records = await this.prisma.project.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.toEntity(r));
  }

  async findByOwnerWithCounts(ownerId: string): Promise<ProjectListItem[]> {
    const records = await this.prisma.project.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { tasks: true } },
        tasks: { select: { status: true } },
      },
    });

    return records.map((r) => {
      const taskCount = r._count.tasks;
      const doneTasks = r.tasks.filter((t) => t.status === 'DONE').length;
      const completionRate =
        taskCount === 0 ? 0 : Math.round((doneTasks / taskCount) * 100);
      const project = this.toEntity(r);
      return Object.assign(Object.create(Object.getPrototypeOf(project)), project, {
        taskCount,
        completionRate,
      });
    });
  }

  async findByIdWithTasks(id: string): Promise<ProjectWithTasks | null> {
    const record = await this.prisma.project.findUnique({
      where: { id },
      include: { tasks: { orderBy: { createdAt: 'desc' } } },
    });
    if (!record) return null;

    const project = this.toEntity(record);
    const tasks = record.tasks.map((t) => this.taskToEntity(t));

    return Object.assign(Object.create(Object.getPrototypeOf(project)), project, { tasks });
  }

  async countByOwner(ownerId: string): Promise<number> {
    return this.prisma.project.count({ where: { ownerId } });
  }

  async findRecentByOwnerWithCounts(ownerId: string, limit: number): Promise<RecentProjectSummary[]> {
    const projects = await this.prisma.project.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        _count: { select: { tasks: true } },
        tasks: { select: { status: true } },
      },
    });

    return projects.map((p) => {
      const taskCount = p._count.tasks;
      const doneTasks = p.tasks.filter((t) => t.status === 'DONE').length;
      const completionRate = taskCount === 0 ? 0 : Math.round((doneTasks / taskCount) * 100);
      return { id: p.id, name: p.name, taskCount, completionRate };
    });
  }

  async create(project: Omit<Project, 'createdAt' | 'updatedAt'>): Promise<Project> {
    const record = await this.prisma.project.create({
      data: {
        id: project.id,
        name: project.name,
        description: project.description,
        ownerId: project.ownerId,
      },
    });
    return this.toEntity(record);
  }

  async update(id: string, data: Partial<Pick<Project, 'name' | 'description'>>): Promise<Project> {
    const record = await this.prisma.project.update({ where: { id }, data });
    return this.toEntity(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.project.delete({ where: { id } });
  }
}
