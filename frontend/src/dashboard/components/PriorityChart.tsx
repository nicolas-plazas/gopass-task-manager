import {
	PieChart,
	Pie,
	Cell,
	Tooltip,
	Legend,
	ResponsiveContainer,
} from 'recharts';
import { useMemo } from 'react';
import type { DashboardMetrics } from '../types';

const COLORS = {
	LOW: '#22c55e',
	MEDIUM: '#f59e0b',
	HIGH: '#f97316',
	URGENT: '#ef4444',
};

interface PriorityChartProps {
	tasksByPriority: DashboardMetrics['tasksByPriority'];
}

export function PriorityChart({ tasksByPriority }: PriorityChartProps) {
	const data = useMemo(
		() => [
			{ name: 'Baja', value: tasksByPriority.LOW, color: COLORS.LOW },
			{ name: 'Media', value: tasksByPriority.MEDIUM, color: COLORS.MEDIUM },
			{ name: 'Alta', value: tasksByPriority.HIGH, color: COLORS.HIGH },
			{ name: 'Urgente', value: tasksByPriority.URGENT, color: COLORS.URGENT },
		],
		[tasksByPriority],
	);

	const allEmpty = data.every((d) => d.value === 0);

	if (allEmpty) {
		return (
			<div className='priority-chart priority-chart--empty'>
				<p className='priority-chart__empty-msg'>No hay tareas aún</p>
			</div>
		);
	}

	return (
		<ResponsiveContainer width='100%' height={240}>
			<PieChart style={{ fontFamily: 'inherit' }}>
				<Pie
					data={data}
					dataKey='value'
					nameKey='name'
					innerRadius={55}
					outerRadius={85}
					paddingAngle={3}
				>
					{data.map((entry, index) => (
						<Cell key={index} fill={entry.color} />
					))}
				</Pie>
				<Tooltip formatter={(value, name) => [value, name]} />
				<Legend
					iconType='circle'
					iconSize={10}
					wrapperStyle={{ fontSize: 12 }}
				/>
			</PieChart>
		</ResponsiveContainer>
	);
}
