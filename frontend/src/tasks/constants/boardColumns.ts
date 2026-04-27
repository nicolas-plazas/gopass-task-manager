import type { TaskStatus } from '@shared/types';
import { STATUS_LABEL } from '@shared/constants/taskLabels';

export interface BoardColumn {
  status: TaskStatus;
  label: string;
}

export const BOARD_COLUMNS: BoardColumn[] = [
  { status: 'TODO', label: STATUS_LABEL['TODO'] },
  { status: 'IN_PROGRESS', label: STATUS_LABEL['IN_PROGRESS'] },
  { status: 'DONE', label: STATUS_LABEL['DONE'] },
  { status: 'CANCELLED', label: STATUS_LABEL['CANCELLED'] },
];
