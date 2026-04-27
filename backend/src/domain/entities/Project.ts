export class Project {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly description: string | null,
    public readonly ownerId: string,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
  ) {}

  static create(
    props: Omit<Project, 'createdAt' | 'updatedAt'> &
      Partial<Pick<Project, 'createdAt' | 'updatedAt'>>,
  ): Project {
    return new Project(
      props.id,
      props.name,
      props.description,
      props.ownerId,
      props.createdAt ?? new Date(),
      props.updatedAt ?? new Date(),
    );
  }
}
