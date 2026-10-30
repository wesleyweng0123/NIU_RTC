'use client';

export default function Tag({
  children,
  variant = 'default',
  size = 'md',
  className = '',
  onClick,
  ...props
}) {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    primary: 'bg-blue-100 text-blue-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-50 text-blue-700'
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-sm',
    lg: 'px-3 py-1 text-base'
  };

  const baseClasses = 'inline-flex items-center font-medium rounded-full';
  const interactiveClasses = onClick ? 'cursor-pointer hover:opacity-80' : '';

  const classes = [
    baseClasses,
    variants[variant],
    sizes[size],
    interactiveClasses,
    className
  ].filter(Boolean).join(' ');

  return (
    <span
      className={classes}
      onClick={onClick}
      {...props}
    >
      {children}
    </span>
  );
} 