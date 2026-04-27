import type { OpenAPIV3 } from 'openapi-types';

// ── Reusable components ────────────────────────────────────────────────────

const bearerAuth: OpenAPIV3.SecuritySchemeObject = {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
};

const ErrorSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  required: ['success', 'message'],
  properties: {
    success: { type: 'boolean', example: false },
    message: { type: 'string', example: 'Unauthorized' },
  },
};

const UserSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    name: { type: 'string', example: 'Jane Doe' },
    email: { type: 'string', format: 'email', example: 'jane@example.com' },
    createdAt: { type: 'string', format: 'date-time' },
  },
};

const ProjectSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    name: { type: 'string', example: 'My Project' },
    description: { type: 'string', nullable: true, example: 'A short description' },
    ownerId: { type: 'string', format: 'uuid' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

const TaskSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    title: { type: 'string', example: 'Implement login' },
    description: { type: 'string', nullable: true },
    status: {
      type: 'string',
      enum: ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'],
      example: 'TODO',
    },
    priority: {
      type: 'string',
      enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
      example: 'MEDIUM',
    },
    projectId: { type: 'string', format: 'uuid' },
    assigneeId: { type: 'string', format: 'uuid', nullable: true },
    dueDate: { type: 'string', format: 'date-time', nullable: true },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
  },
};

const DashboardMetricsSchema: OpenAPIV3.SchemaObject = {
  type: 'object',
  properties: {
    totalProjects: { type: 'integer', example: 5 },
    totalTasks: { type: 'integer', example: 42 },
    completionRate: {
      type: 'integer',
      description: 'Percentage of DONE tasks out of total (0–100)',
      example: 47,
    },
    totalCancelledTasks: { type: 'integer', example: 4 },
    tasksByStatus: {
      type: 'object',
      properties: {
        TODO: { type: 'integer', example: 10 },
        IN_PROGRESS: { type: 'integer', example: 8 },
        DONE: { type: 'integer', example: 20 },
        CANCELLED: { type: 'integer', example: 4 },
      },
    },
    tasksByPriority: {
      type: 'object',
      properties: {
        LOW: { type: 'integer', example: 5 },
        MEDIUM: { type: 'integer', example: 15 },
        HIGH: { type: 'integer', example: 12 },
        URGENT: { type: 'integer', example: 10 },
      },
    },
    recentProjects: {
      type: 'array',
      description: 'Up to 5 most recent projects owned by the user',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'GoPass MVP' },
          taskCount: { type: 'integer', example: 12 },
          completionRate: {
            type: 'integer',
            description: 'Percentage of DONE tasks in this project (0–100)',
            example: 58,
          },
        },
      },
    },
    overdueTasks: {
      type: 'array',
      description: 'Tasks past their dueDate that are not DONE or CANCELLED',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          title: { type: 'string', example: 'Fix login bug' },
          dueDate: { type: 'string', format: 'date-time' },
          projectId: { type: 'string', format: 'uuid' },
          projectName: { type: 'string', example: 'GoPass MVP' },
        },
      },
    },
  },
};

// ── Reusable responses ─────────────────────────────────────────────────────

const unauthorizedResponse: OpenAPIV3.ResponseObject = {
  description: 'Missing or invalid JWT',
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
};

const notFoundResponse: OpenAPIV3.ResponseObject = {
  description: 'Resource not found',
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
};

const validationErrorResponse: OpenAPIV3.ResponseObject = {
  description: 'Validation error',
  content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
};

// ── Document ───────────────────────────────────────────────────────────────

export const swaggerDocument: OpenAPIV3.Document = {
  openapi: '3.0.3',
  info: {
    title: 'GoPass API',
    description:
      'Task-management REST API. All protected routes require a Bearer JWT obtained from `POST /api/auth/login`.',
    version: '1.0.0',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Local development' }],
  components: {
    securitySchemes: { bearerAuth },
    schemas: {
      Error: ErrorSchema,
      User: UserSchema,
      Project: ProjectSchema,
      Task: TaskSchema,
      DashboardMetrics: DashboardMetricsSchema,
    },
    responses: {
      Unauthorized: unauthorizedResponse,
      NotFound: notFoundResponse,
      ValidationError: validationErrorResponse,
    },
  },
  tags: [
    { name: 'Health', description: 'Server health check' },
    { name: 'Auth', description: 'Authentication & current user' },
    { name: 'Projects', description: 'Project CRUD (owner-scoped)' },
    { name: 'Tasks', description: 'Task CRUD & reorder (project-scoped)' },
    { name: 'Dashboard', description: 'Aggregated metrics for the authenticated user' },
  ],
  paths: {
    // ── Health ─────────────────────────────────────────────────────────────
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Health check',
        responses: {
          200: {
            description: 'Server is up',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: { timestamp: { type: 'string', format: 'date-time' } },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ── Auth ───────────────────────────────────────────────────────────────
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', minLength: 2, maxLength: 100, example: 'Jane Doe' },
                  email: { type: 'string', format: 'email', example: 'jane@example.com' },
                  password: {
                    type: 'string',
                    minLength: 8,
                    maxLength: 64,
                    format: 'password',
                    example: 'secret123',
                  },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'User created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          409: {
            description: 'Email already taken',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },

    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login and receive a JWT',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', format: 'email', example: 'jane@example.com' },
                  password: {
                    type: 'string',
                    minLength: 1,
                    format: 'password',
                    example: 'secret123',
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Authenticated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                      type: 'object',
                      properties: {
                        token: { type: 'string', example: 'eyJhbGci...' },
                        user: { $ref: '#/components/schemas/User' },
                      },
                    },
                  },
                },
              },
            },
          },
          401: {
            description: 'Invalid credentials',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
          },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },

    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Current user profile',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    // ── Projects ───────────────────────────────────────────────────────────
    '/api/projects': {
      get: {
        tags: ['Projects'],
        summary: 'List all projects owned by the authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Project list',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Project' } },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Projects'],
        summary: 'Create a new project',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name'],
                properties: {
                  name: {
                    type: 'string',
                    minLength: 3,
                    maxLength: 100,
                    example: 'GoPass MVP',
                  },
                  description: {
                    type: 'string',
                    maxLength: 500,
                    nullable: true,
                    example: 'Task tracker for the GoPass project',
                  },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Project created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Project' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },

    '/api/projects/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
          description: 'Project UUID',
        },
      ],
      get: {
        tags: ['Projects'],
        summary: 'Get a single project by ID',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Project found',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Project' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      patch: {
        tags: ['Projects'],
        summary: 'Update a project (partial)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string', minLength: 3, maxLength: 100, example: 'Renamed project' },
                  description: { type: 'string', maxLength: 500, nullable: true },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Project updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Project' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
      delete: {
        tags: ['Projects'],
        summary: 'Delete a project',
        security: [{ bearerAuth: [] }],
        responses: {
          204: { description: 'Project deleted' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    // ── Tasks (nested under project) ───────────────────────────────────────
    '/api/projects/{projectId}/tasks': {
      parameters: [
        {
          name: 'projectId',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
          description: 'Parent project UUID',
        },
      ],
      get: {
        tags: ['Tasks'],
        summary: 'List tasks for a project',
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'status',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'] },
          },
          {
            name: 'priority',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] },
          },
        ],
        responses: {
          200: {
            description: 'Task list',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { type: 'array', items: { $ref: '#/components/schemas/Task' } },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
      post: {
        tags: ['Tasks'],
        summary: 'Create a task inside a project',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title'],
                properties: {
                  title: { type: 'string', minLength: 1, maxLength: 200, example: 'Implement login' },
                  description: { type: 'string', maxLength: 1000, nullable: true },
                  status: {
                    type: 'string',
                    enum: ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'],
                    default: 'TODO',
                  },
                  priority: {
                    type: 'string',
                    enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'],
                    default: 'MEDIUM',
                  },
                  assigneeId: { type: 'string', format: 'uuid', nullable: true },
                  dueDate: {
                    type: 'string',
                    example: '2025-12-31',
                    description: 'YYYY-MM-DD or ISO datetime. Send empty string / null to clear.',
                    nullable: true,
                  },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Task created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Task' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },

    // ── Tasks (top-level) ──────────────────────────────────────────────────
    '/api/tasks/{id}': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
          description: 'Task UUID',
        },
      ],
      patch: {
        tags: ['Tasks'],
        summary: 'Update a task (partial)',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string', minLength: 1, maxLength: 200 },
                  description: { type: 'string', maxLength: 1000, nullable: true },
                  status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'] },
                  priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] },
                  assigneeId: { type: 'string', format: 'uuid', nullable: true },
                  dueDate: { type: 'string', nullable: true, example: '2025-12-31' },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Task updated',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Task' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Delete a task',
        security: [{ bearerAuth: [] }],
        responses: {
          204: { description: 'Task deleted' },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/api/tasks/{id}/reorder': {
      parameters: [
        {
          name: 'id',
          in: 'path',
          required: true,
          schema: { type: 'string', format: 'uuid' },
          description: 'Task UUID',
        },
      ],
      patch: {
        tags: ['Tasks'],
        summary: 'Move a task to a new status column',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['status'],
                properties: {
                  status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'] },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Task reordered',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Task' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
          422: { $ref: '#/components/responses/ValidationError' },
        },
      },
    },

    // ── Dashboard ──────────────────────────────────────────────────────────
    '/api/dashboard/metrics': {
      get: {
        tags: ['Dashboard'],
        summary: 'Get aggregated metrics for the authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Dashboard metrics',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/DashboardMetrics' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
  },
};
