import type { ReactNode } from 'react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
	open: boolean;
	onClose: () => void;
	onConfirm: () => void;
	title: string;
	message: ReactNode;
	confirmLabel?: string;
	cancelLabel?: string;
	isDanger?: boolean;
	isPending?: boolean;
}

export function ConfirmDialog({
	open,
	onClose,
	onConfirm,
	title,
	message,
	confirmLabel = 'Confirm',
	cancelLabel = 'Cancel',
	isDanger = false,
	isPending = false,
}: ConfirmDialogProps) {
	return (
		<Modal open={open} onClose={onClose} title={title}>
			<div className='confirm-dialog'>
				<div className='confirm-dialog__message'>{message}</div>
				<div className='confirm-dialog__actions'>
					<button
						className='btn btn--secondary btn--md'
						onClick={onClose}
						disabled={isPending}
					>
						{cancelLabel}
					</button>
					<button
						className={`btn ${isDanger ? 'btn--danger' : 'btn--primary'} btn--md`}
						onClick={onConfirm}
						disabled={isPending}
					>
						{isPending ? (
							<span className='btn__spinner' aria-hidden='true' />
						) : null}
						{confirmLabel}
					</button>
				</div>
			</div>
		</Modal>
	);
}
