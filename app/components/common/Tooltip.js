'use client';

import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

export default function Tooltip({
  content,
  children,
  position = 'top',
  className = '',
  ...props
}) {
  const [isVisible, setIsVisible] = useState(false);
  const [tooltipStyle, setTooltipStyle] = useState({});
  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);

  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 -translate-y-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 translate-y-2',
    left: 'right-full top-1/2 -translate-y-1/2 -translate-x-2',
    right: 'left-full top-1/2 -translate-y-1/2 translate-x-2'
  };

  const updateTooltipPosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

    let style = {};

    switch (position) {
      case 'top':
        style = {
          left: triggerRect.left + scrollLeft + triggerRect.width / 2,
          top: triggerRect.top + scrollTop - tooltipRect.height - 8
        };
        break;
      case 'bottom':
        style = {
          left: triggerRect.left + scrollLeft + triggerRect.width / 2,
          top: triggerRect.top + scrollTop + triggerRect.height + 8
        };
        break;
      case 'left':
        style = {
          left: triggerRect.left + scrollLeft - tooltipRect.width - 8,
          top: triggerRect.top + scrollTop + triggerRect.height / 2
        };
        break;
      case 'right':
        style = {
          left: triggerRect.left + scrollLeft + triggerRect.width + 8,
          top: triggerRect.top + scrollTop + triggerRect.height / 2
        };
        break;
    }

    setTooltipStyle(style);
  };

  useEffect(() => {
    if (isVisible) {
      updateTooltipPosition();
      window.addEventListener('scroll', updateTooltipPosition);
      window.addEventListener('resize', updateTooltipPosition);
    }

    return () => {
      window.removeEventListener('scroll', updateTooltipPosition);
      window.removeEventListener('resize', updateTooltipPosition);
    };
  }, [isVisible, position]);

  const handleMouseEnter = () => {
    setIsVisible(true);
  };

  const handleMouseLeave = () => {
    setIsVisible(false);
  };

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className="inline-block"
        {...props}
      >
        {children}
      </div>

      {isVisible &&
        createPortal(
          <div
            ref={tooltipRef}
            className={`fixed z-50 px-2 py-1 text-sm text-white bg-gray-900 rounded shadow-lg ${positions[position]} ${className}`}
            style={tooltipStyle}
            role="tooltip"
          >
            {content}
            <div
              className={`absolute w-2 h-2 bg-gray-900 transform rotate-45 ${
                position === 'top'
                  ? 'bottom-[-4px] left-1/2 -translate-x-1/2'
                  : position === 'bottom'
                  ? 'top-[-4px] left-1/2 -translate-x-1/2'
                  : position === 'left'
                  ? 'right-[-4px] top-1/2 -translate-y-1/2'
                  : 'left-[-4px] top-1/2 -translate-y-1/2'
              }`}
            />
          </div>,
          document.body
        )}
    </>
  );
} 