'use client';

export default function Avatar({
  src,
  alt,
  size = 'md',
  variant = 'circle',
  className = '',
  ...props
}) {
  const sizes = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-14 h-14',
    '2xl': 'w-16 h-16'
  };

  const variants = {
    circle: 'rounded-full',
    square: 'rounded-lg',
    rounded: 'rounded-md'
  };

  const baseClasses = 'inline-block overflow-hidden bg-gray-100';
  const imageClasses = 'w-full h-full object-cover';

  const classes = [
    baseClasses,
    sizes[size],
    variants[variant],
    className
  ].filter(Boolean).join(' ');

  if (!src) {
    return (
      <div className={classes} {...props}>
        <div className="w-full h-full flex items-center justify-center bg-gray-200">
          <span className="text-gray-500 text-sm font-medium">
            {alt?.charAt(0).toUpperCase() || '?'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className={classes} {...props}>
      <img
        src={src}
        alt={alt}
        className={imageClasses}
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = '';
          e.target.parentElement.innerHTML = `
            <div class="w-full h-full flex items-center justify-center bg-gray-200">
              <span class="text-gray-500 text-sm font-medium">
                ${alt?.charAt(0).toUpperCase() || '?'}
              </span>
            </div>
          `;
        }}
      />
    </div>
  );
} 