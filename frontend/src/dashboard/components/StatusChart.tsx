import {
	BarChart,
	Bar,
	XAxis,
	YAxis,
	Tooltip,
	ResponsiveContainer,
	Cell,
} from 'recharts';
import { useMemo } from 'react';
import type { DashboardMetrics } from '../types';

const BAR_COLORS = ['#94a3b8', '#f59e0b', '#22c55e', '#ef4444'];

interface StatusChartProps {
	tasksByStatus: DashboardMetrics['tasksByStatus'];
}

export function StatusChart({ tasksByStatus }: StatusChartProps) {
	const darkMode =
		typeof window !== 'undefined' &&
		typeof window.matchMedia === 'function' &&
		window.matchMedia('(prefers-color-scheme: dark)').matches;

	const axisStroke = darkMode ? '#475569' : '#cbd5e1';
	const labelFill = darkMode ? '#94a3b8' : '#64748b';

	const data = useMemo(
		() => [
			{ name: 'Por hacer', value: tasksByStatus.TODO ?? 0 },
			{ name: 'En progreso', value: tasksByStatus.IN_PROGRESS ?? 0 },
			{ name: 'Completadas', value: tasksByStatus.DONE ?? 0 },
			{ name: 'Canceladas', value: tasksByStatus.CANCELLED ?? 0 },
		],
		[tasksByStatus],
	);

	return (
		<ResponsiveContainer width='100%' height={220}>
			<BarChart data={data} style={{ fontFamily: 'inherit' }}>
				<XAxis
					dataKey='name'
					tick={{ fontSize: 12, fill: labelFill }}
					axisLine={{ stroke: axisStroke }}
					tickLine={false}
				/>
				<YAxis
					allowDecimals={false}
					tick={{ fontSize: 12, fill: labelFill }}
					axisLine={{ stroke: axisStroke }}
					tickLine={false}
				/>
				<Tooltip formatter={(value) => [value, 'Tasks']} />
				<Bar dataKey='value' radius={[4, 4, 0, 0]}>
					{data.map((_entry, index) => (
						<Cell key={index} fill={BAR_COLORS[index % BAR_COLORS.length]} />
					))}
				</Bar>
			</BarChart>
		</ResponsiveContainer>
	);
}
