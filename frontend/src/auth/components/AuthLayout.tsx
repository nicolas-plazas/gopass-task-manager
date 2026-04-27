import type { ReactNode } from 'react';

interface AuthLayoutProps {
	children: ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
	return (
		<div className='auth-layout'>
			<div className='auth-layout__card'>
				<div className='auth-layout__brand'>
					<h1 className='auth-layout__logo'>GoPass</h1>
					<p className='auth-layout__tagline'>
						Gestiona tus proyectos y tareas
					</p>
				</div>
				{children}
			</div>
		</div>
	);
}
