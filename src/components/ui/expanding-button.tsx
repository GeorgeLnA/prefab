import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface ExpandingButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  children: React.ReactNode;
  to: string;
  className?: string;
}

// Full-width amber link button used at the foot of cards.
const ExpandingButton = React.forwardRef<HTMLAnchorElement, ExpandingButtonProps>(
  ({ children, to, className, ...props }, ref) => {
    return (
      <Link ref={ref} to={to} className={cn('btn group/btn w-full bg-primary text-gray-900', className)} {...props}>
        <span className="inline-block whitespace-nowrap transition-all duration-300 ease-out-quint md:group-hover/btn:-translate-y-[160%] md:group-hover/btn:opacity-0">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 z-10 flex translate-y-full items-center justify-center whitespace-nowrap bg-gray-900 text-white opacity-0 transition-all duration-300 ease-out-quint md:group-hover/btn:translate-y-0 md:group-hover/btn:opacity-100"
        >
          {children}
        </span>
      </Link>
    );
  },
);

ExpandingButton.displayName = 'ExpandingButton';

export { ExpandingButton };
