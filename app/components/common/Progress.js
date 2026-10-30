'use client';

export default function Progress({
  value,
  max = 100,
  size = 'md',
  variant = 'primary',
  showLabel = false,
  className = '',
  ...props
}) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-4'
  };

  const variants = {
    primary: 'bg-blue-600',
    success: 'bg-green-600',
    warning: 'bg-yellow-600',
    danger: 'bg-red-600',
    info: 'bg-blue-400'
  };

  return (
    <div className={className} {...props}>
      <div className="relative">
        <div className="overflow-hidden h-full bg-gray-200 rounded-full">
          <div
            className={`${sizes[size]} ${variants[variant]} rounded-full transition-all duration-300 ease-out`}
            style={{ width: `${percentage}%` }}
            role="progressbar"
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={max}
          />
        </div>
        {showLabel && (
          <div className="mt-1 text-sm text-gray-600 text-right">
            {percentage.toFixed(0)}%
          </div>
        )}
      </div>
    </div>
  );
} 