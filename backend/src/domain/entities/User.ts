export interface UserPublicDTO {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export class User {
  constructor(
    public readonly id: string,
    public readonly email: string,
    public readonly password: string,
    public readonly name: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  toPublicDTO(): UserPublicDTO {
    return {
      id: this.id,
      email: this.email,
      name: this.name,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  static create(
    props: Omit<User, 'createdAt' | 'updatedAt' | 'toPublicDTO'> &
      Partial<Pick<User, 'createdAt' | 'updatedAt'>>,
  ): User {
    return new User(
      props.id,
      props.email,
      props.password,
      props.name,
      props.createdAt ?? new Date(),
      props.updatedAt ?? new Date(),
    );
  }
}
