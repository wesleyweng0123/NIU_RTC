'use client';

export default function Checkbox({
  checked = false,
  onChange,
  disabled = false,
  label,
  size = 'md',
  className = '',
  ...props
}) {
  const sizes = {
    sm: {
      wrapper: 'h-4 w-4',
      check: 'h-3 w-3'
    },
    md: {
      wrapper: 'h-5 w-5',
      check: 'h-4 w-4'
    },
    lg: {
      wrapper: 'h-6 w-6',
      check: 'h-5 w-5'
    }
  };

  const baseClasses = 'relative inline-flex items-center';
  const wrapperClasses = 'flex items-center justify-center rounded border-2 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2';
  const checkedClasses = checked ? 'border-blue-600 bg-blue-600' : 'border-gray-300';
  const disabledClasses = disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer';

  const classes = [
    baseClasses,
    className
  ].filter(Boolean).join(' ');

  const wrapperClass = [
    wrapperClasses,
    sizes[size].wrapper,
    checkedClasses,
    disabledClasses
  ].filter(Boolean).join(' ');

  return (
    <label className={classes}>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(e) => !disabled && onChange?.(e.target.checked)}
        disabled={disabled}
        {...props}
      />
      <span className={wrapperClass}>
        {checked && (
          <svg
            className={`${sizes[size].check} text-white`}
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
        )}
      </span>
      {label && (
        <span className={`ml-2 text-sm ${disabled ? 'text-gray-500' : 'text-gray-700'}`}>
          {label}
        </span>
      )}
    </label>
  );
} 