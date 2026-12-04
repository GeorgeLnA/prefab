import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface InteractiveHoverButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  text?: string;
  asLink?: boolean;
  href?: string;
  to?: string;
}

// Amber by default; pass a `bg-gray-*` class for the dark version.
const InteractiveHoverButton = React.forwardRef<HTMLButtonElement, InteractiveHoverButtonProps>(
  ({ text = 'Button', className, asLink = false, href, to, children, ...props }, ref) => {
    const isDark = className?.includes('bg-gray') || className?.includes('bg-grey');
    const rest = isDark ? 'bg-gray-900 text-white' : 'bg-primary text-gray-900';
    const hover = isDark ? 'bg-primary text-gray-900' : 'bg-gray-900 text-white';
    const label = text || children;
    const classes = cn('btn group/btn', rest, className);

    const content = (
      <>
        <span className="inline-block whitespace-nowrap transition-all duration-300 ease-out-quint md:group-hover/btn:-translate-y-[160%] md:group-hover/btn:opacity-0">
          {label}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-0 z-10 flex translate-y-full items-center justify-center whitespace-nowrap opacity-0 transition-all duration-300 ease-out-quint md:group-hover/btn:translate-y-0 md:group-hover/btn:opacity-100',
            hover,
          )}
        >
          {label}
        </span>
      </>
    );

    if (asLink && (to || href)) {
      return (
        <Link to={(to || href) as string} ref={ref as unknown as React.Ref<HTMLAnchorElement>} className={classes}>
          {content}
        </Link>
      );
    }

    return (
      <button ref={ref} className={classes} {...props}>
        {content}
      </button>
    );
  },
);

InteractiveHoverButton.displayName = 'InteractiveHoverButton';

export { InteractiveHoverButton };
