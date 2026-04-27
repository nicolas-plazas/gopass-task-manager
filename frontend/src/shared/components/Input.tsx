import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className = '', ...props }, ref) => {
    return (
      <div className="input-group">
        {label ? (
          <label htmlFor={id} className="input-group__label">
            {label}
          </label>
        ) : null}
        <input
          ref={ref}
          id={id}
          className={`input-group__field ${error ? 'input-group__field--error' : ''} ${className}`.trim()}
          {...props}
        />
        {error ? <span className="input-group__error">{error}</span> : null}
      </div>
    );
  },
);

Input.displayName = 'Input';
