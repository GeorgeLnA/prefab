import * as React from 'react';
import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

type Variant =
  | 'primary'
  | 'secondary'
  | 'white'
  | 'whiteOnYellow'
  | 'yellow'
  | 'yellowOnWhite'
  | 'greyToYellow'
  | 'greyToWhite'
  | 'whiteToGrey'
  | 'dark';

interface AnimatedButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  children: React.ReactNode;
  className?: string;
  asLink?: boolean;
  href?: string;
  variant?: Variant;
  size?: 'sm' | 'md' | 'lg';
  /** Applied to both label layers (resting + hover), e.g. uppercase/tracking, so the hover matches. */
  labelClassName?: string;
}

// Resting colours, and the colours of the layer that slides in on hover.
// Pick by the surface the button sits on:
//   light surface  -> primary / yellowOnWhite / dark
//   dark or photo  -> yellow / white / greyToYellow
//   amber band     -> whiteOnYellow / whiteToGrey / greyToWhite
const AMBER = 'bg-primary text-gray-900';
const INK = 'bg-gray-900 text-white';
const PAPER = 'bg-white text-gray-900';

const VARIANTS: Record<Variant, { rest: string; hover: string }> = {
  yellow: { rest: AMBER, hover: PAPER },
  primary: { rest: AMBER, hover: INK },
  yellowOnWhite: { rest: AMBER, hover: INK },
  dark: { rest: INK, hover: PAPER },
  greyToWhite: { rest: INK, hover: PAPER },
  greyToYellow: { rest: INK, hover: AMBER },
  whiteOnYellow: { rest: PAPER, hover: INK },
  whiteToGrey: { rest: PAPER, hover: INK },
  white: { rest: PAPER, hover: AMBER },
  secondary: { rest: PAPER, hover: AMBER },
};

const SIZES = { sm: 'btn-sm', md: '', lg: 'btn-lg' } as const;

const AnimatedButton = React.forwardRef<HTMLButtonElement, AnimatedButtonProps>(
  ({ children, className, labelClassName, asLink = false, href, variant = 'yellow', size = 'md', onClick, ...props }, ref) => {
    const colors = VARIANTS[variant] ?? VARIANTS.yellow;
    const classes = cn('btn group/btn', SIZES[size], colors.rest, className);

    const content = (
      <>
        <span
          className={cn(
            'inline-block whitespace-nowrap transition-all duration-300 ease-out-quint md:group-hover/btn:-translate-y-[160%] md:group-hover/btn:opacity-0',
            labelClassName,
          )}
        >
          {children}
        </span>
        <span
          aria-hidden="true"
          className={cn(
            'absolute inset-0 z-10 flex translate-y-full items-center justify-center whitespace-nowrap opacity-0 transition-all duration-300 ease-out-quint md:group-hover/btn:translate-y-0 md:group-hover/btn:opacity-100',
            colors.hover,
          )}
        >
          <span className={labelClassName}>{children}</span>
        </span>
      </>
    );

    if (asLink && href) {
      return (
        <Link to={href} className={classes} onClick={onClick as unknown as React.MouseEventHandler<HTMLAnchorElement>}>
          {content}
        </Link>
      );
    }

    return (
      <button ref={ref} type="button" className={classes} onClick={onClick} {...props}>
        {content}
      </button>
    );
  },
);

AnimatedButton.displayName = 'AnimatedButton';

export { AnimatedButton, type AnimatedButtonProps };
