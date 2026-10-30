'use client';

export default function Switch({
  checked = false,
  onChange,
  disabled = false,
  size = 'md',
  className = '',
  ...props
}) {
  const sizes = {
    sm: {
      switch: 'h-4 w-7',
      dot: 'h-3 w-3',
      translate: 'translate-x-3'
    },
    md: {
      switch: 'h-5 w-9',
      dot: 'h-4 w-4',
      translate: 'translate-x-4'
    },
    lg: {
      switch: 'h-6 w-11',
      dot: 'h-5 w-5',
      translate: 'translate-x-5'
    }
  };

  const baseClasses = 'relative inline-flex flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : '';
  const checkedClasses = checked ? 'bg-blue-600' : 'bg-gray-200';

  const classes = [
    baseClasses,
    sizes[size].switch,
    checkedClasses,
    disabledClasses,
    className
  ].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={classes}
      onClick={() => !disabled && onChange?.(!checked)}
      disabled={disabled}
      {...props}
    >
      <span
        className={`pointer-events-none inline-block transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          checked ? sizes[size].translate : 'translate-x-0'
        } ${sizes[size].dot}`}
      />
    </button>
  );
} 