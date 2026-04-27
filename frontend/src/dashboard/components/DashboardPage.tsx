import { usePageTitle } from '@shared/hooks/usePageTitle';
import { useDashboardMetrics } from '../hooks/useDashboardMetrics';
import { StatsCard } from './StatsCard';
import { StatusChart } from './StatusChart';
import { PriorityChart } from './PriorityChart';
import { RecentProjects } from './RecentProjects';
import { OverdueTasks } from './OverdueTasks';
import {
	IconCancelled,
	IconDone,
	IconOverdue,
	IconProjects,
	IconTasks,
} from '../../shared/icons';

function DashboardSkeleton() {
	return (
		<div
			className='dashboard dashboard--skeleton'
			aria-busy='true'
			aria-label='Loading dashboard'
		>
			<div className='dashboard__stats'>
				{[0, 1, 2, 3].map((i) => (
					<div key={i} className='skeleton skeleton--card' />
				))}
			</div>
			<div className='dashboard__charts'>
				<div className='skeleton skeleton--chart' />
				<div className='skeleton skeleton--chart' />
			</div>
			<div className='dashboard__lists'>
				<div className='skeleton skeleton--list' />
				<div className='skeleton skeleton--list' />
			</div>
		</div>
	);
}

export function DashboardPage() {
	usePageTitle('Dashboard');
	const { data, isLoading, isError, refetch } = useDashboardMetrics();

	if (isLoading) {
		return <DashboardSkeleton />;
	}

	if (isError || !data) {
		return (
			<div className='dashboard dashboard--error' role='alert'>
				<p>No se pudieron cargar las métricas del dashboard.</p>
				<button
					className='btn btn--secondary btn--md'
					onClick={() => refetch()}
				>
					Reintentar
				</button>
			</div>
		);
	}

	return (
		<div className='dashboard'>
			{/* Row 1: Stats */}
			<section className='dashboard__stats' aria-label='Stats'>
				<StatsCard
					value={data.totalProjects}
					label='Proyectos'
					accentColor='#6366f1'
					icon={<IconProjects />}
				/>
				<StatsCard
					value={data.totalTasks}
					label='Tareas'
					accentColor='#f59e0b'
					icon={<IconTasks />}
				/>
				<StatsCard
					value={`${data.completionRate}%`}
					label='Completadas'
					accentColor='#22c55e'
					icon={<IconDone />}
				/>
				<StatsCard
					value={data.overdueTasks.length}
					label='Vencidas'
					accentColor='#ef4444'
					icon={<IconOverdue />}
				/>
				<StatsCard
					value={data.totalCancelledTasks}
					label='Canceladas'
					accentColor='#000000'
					icon={<IconCancelled />}
				/>
			</section>

			{/* Row 2: Charts */}
			<div className='dashboard__charts'>
				<section
					className='dashboard__widget dashboard__widget--60'
					aria-label='Tareas por estado'
				>
					<h2 className='dashboard__widget-title'>Tareas por estado</h2>
					<StatusChart tasksByStatus={data.tasksByStatus} />
				</section>
				<section
					className='dashboard__widget dashboard__widget--40'
					aria-label='Tareas por prioridad'
				>
					<h2 className='dashboard__widget-title'>Tareas por prioridad</h2>
					<PriorityChart tasksByPriority={data.tasksByPriority} />
				</section>
			</div>

			{/* Row 3: Lists */}
			<div className='dashboard__lists'>
				<section
					className='dashboard__widget dashboard__widget--60'
					aria-label='Proyectos recientes'
				>
					<h2 className='dashboard__widget-title'>Proyectos recientes</h2>
					<RecentProjects projects={data.recentProjects} />
				</section>
				<section
					className='dashboard__widget dashboard__widget--40'
					aria-label='Tareas vencidas'
				>
					<h2 className='dashboard__widget-title'>Tareas vencidas</h2>
					<OverdueTasks tasks={data.overdueTasks} />
				</section>
			</div>
		</div>
	);
}
