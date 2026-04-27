import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export function Navbar() {
	const navigate = useNavigate();
	const { user, logout } = useAuthStore();

	const handleLogout = () => {
		logout();
		navigate('/login', { replace: true });
	};

	return (
		<nav className='navbar' aria-label='Main navigation'>
			<div className='navbar__brand'>
				<Link to='/dashboard' className='navbar__logo'>
					GoPass
				</Link>
			</div>

			<div className='navbar__links'>
				<Link to='/dashboard' className='navbar__link'>
					Dashboard
				</Link>
				<Link to='/projects' className='navbar__link'>
					Proyectos
				</Link>
			</div>

			<div className='navbar__user'>
				{user ? (
					<span className='navbar__username' aria-label='Logged in as'>
						{user.name}
					</span>
				) : null}
				<button
					className='btn btn--ghost btn--sm navbar__logout'
					onClick={handleLogout}
					aria-label='Log out'
				>
					Salir
				</button>
			</div>
		</nav>
	);
}
