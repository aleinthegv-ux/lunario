import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'subtle' | 'danger';
}

export function Button({ variant = 'default', className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`ctrl-btn ctrl-btn--${variant} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
