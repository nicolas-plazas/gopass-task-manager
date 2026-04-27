import { Component } from 'react';
import type { ReactNode } from 'react';

interface Props {
	children: ReactNode;
}

interface State {
	hasError: boolean;
	error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
	constructor(props: Props) {
		super(props);
		this.state = { hasError: false, error: null };
	}

	static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error };
	}

	render() {
		if (this.state.hasError) {
			return (
				<div className='error-page' role='alert'>
					<h1 className='error-page__code'>500</h1>
					<h2 className='error-page__title'>Something went wrong</h2>
					<p className='error-page__message'>
						An unexpected error occurred. Please try refreshing the page.
					</p>
					<button
						className='btn btn--primary btn--md'
						onClick={() => window.location.reload()}
					>
						Refresh page
					</button>
				</div>
			);
		}

		return this.props.children;
	}
}
