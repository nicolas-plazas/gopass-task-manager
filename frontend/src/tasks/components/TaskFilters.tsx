import { useSearchParams } from 'react-router-dom';
import type { TaskPriority } from '../types';

const PRIORITY_OPTIONS: Array<{ value: TaskPriority | ''; label: string }> = [
	{ value: '', label: 'Todas las prioridades' },
	{ value: 'LOW', label: 'Bajo' },
	{ value: 'MEDIUM', label: 'Medio' },
	{ value: 'HIGH', label: 'Alto' },
	{ value: 'URGENT', label: 'Urgente' },
];

export function TaskFilters() {
	const [searchParams, setSearchParams] = useSearchParams();
	const priority = searchParams.get('priority') ?? '';

	const handlePriorityChange = (value: string) => {
		setSearchParams((prev) => {
			const next = new URLSearchParams(prev);
			if (value) {
				next.set('priority', value);
			} else {
				next.delete('priority');
			}
			return next;
		});
	};

	return (
		<div className='task-filters'>
			<select
				className='task-filters__select'
				aria-label='Filter by priority'
				value={priority}
				onChange={(e) => handlePriorityChange(e.target.value)}
			>
				{PRIORITY_OPTIONS.map((opt) => (
					<option key={opt.value} value={opt.value}>
						{opt.label}
					</option>
				))}
			</select>
		</div>
	);
}
