'use client';

export default function Badge({
  children,
  variant = 'default',
  size = 'md',
  dot = false,
  className = '',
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
  const dotClasses = dot ? 'pl-1.5' : '';

  const classes = [
    baseClasses,
    variants[variant],
    sizes[size],
    dotClasses,
    className
  ].filter(Boolean).join(' ');

  return (
    <span className={classes} {...props}>
      {dot && (
        <span className="mr-1.5 h-2 w-2 rounded-full bg-current" />
      )}
      {children}
    </span>
  );
} 