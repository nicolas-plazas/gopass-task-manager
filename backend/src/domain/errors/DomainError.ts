export class DomainError extends Error {
	constructor(
		public readonly code: string,
		message: string,
		public readonly statusCode: number = 400,
	) {
		super(message);
		this.name = 'DomainError';
		Object.setPrototypeOf(this, new.target.prototype);
	}
}

export class EmailAlreadyExistsError extends DomainError {
	constructor() {
		super('EMAIL_ALREADY_EXISTS', 'Email ya en uso', 409);
	}
}

export class InvalidCredentialsError extends DomainError {
	constructor() {
		super('INVALID_CREDENTIALS', 'Correo o contraseña incorrecto', 401);
	}
}

export class UserNotFoundError extends DomainError {
	constructor() {
		super('USER_NOT_FOUND', 'User not found', 404);
	}
}

export class ProjectNotFoundError extends DomainError {
	constructor() {
		super('PROJECT_NOT_FOUND', 'Project not found', 404);
	}
}

export class ForbiddenError extends DomainError {
	constructor(message = 'You do not have permission to perform this action') {
		super('FORBIDDEN', message, 403);
	}
}

export class TaskNotFoundError extends DomainError {
	constructor() {
		super('TASK_NOT_FOUND', 'Task not found', 404);
	}
}
