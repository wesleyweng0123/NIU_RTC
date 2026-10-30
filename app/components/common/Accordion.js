'use client';

import { useState } from 'react';

export default function Accordion({
  items = [],
  multiple = false,
  defaultOpen = [],
  className = '',
  ...props
}) {
  const [openItems, setOpenItems] = useState(defaultOpen);

  const handleToggle = (index) => {
    if (multiple) {
      setOpenItems((prev) =>
        prev.includes(index)
          ? prev.filter((i) => i !== index)
          : [...prev, index]
      );
    } else {
      setOpenItems((prev) =>
        prev.includes(index) ? [] : [index]
      );
    }
  };

  return (
    <div className={`space-y-2 ${className}`} {...props}>
      {items.map((item, index) => (
        <div
          key={index}
          className="border border-gray-200 rounded-lg overflow-hidden"
        >
          <button
            className="w-full px-4 py-3 text-left bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            onClick={() => handleToggle(index)}
            aria-expanded={openItems.includes(index)}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {item.icon && (
                  <span className="mr-2 text-gray-500">{item.icon}</span>
                )}
                <span className="font-medium text-gray-900">{item.title}</span>
              </div>
              <svg
                className={`h-5 w-5 text-gray-500 transform transition-transform ${
                  openItems.includes(index) ? 'rotate-180' : ''
                }`}
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
          </button>
          {openItems.includes(index) && (
            <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
              {item.content}
            </div>
          )}
        </div>
      ))}
    </div>
  );
} 