
import React from 'react';
import Spinner from './Spinner';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  children: React.ReactNode;
  isLoading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className = '', isLoading = false, ...props }) => {
  const baseClasses = 'px-4 py-2 rounded-md font-semibold focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white transition-all duration-200 disabled:cursor-not-allowed flex items-center justify-center gap-2';

  const variantClasses = {
    primary: 'text-white bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 focus:ring-indigo-500 disabled:bg-gray-200 disabled:text-gray-500 disabled:bg-none',
    secondary: 'bg-white hover:bg-gray-100 focus:ring-indigo-500 text-gray-700 border border-gray-300 disabled:opacity-50',
    danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500 text-white disabled:opacity-50',
  };
  
  const finalProps = { ...props, disabled: props.disabled || isLoading };

  return (
    <button className={`${baseClasses} ${variantClasses[variant]} ${className}`} {...finalProps}>
      {isLoading && <Spinner />}
      {children}
    </button>
  );
};

export default Button;
