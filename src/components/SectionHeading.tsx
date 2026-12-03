import React from 'react';
import { cn } from '../lib/utils';

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: 'left' | 'center';
  /** Set when the heading sits on a charcoal band. */
  onDark?: boolean;
  as?: 'h2' | 'h3';
  className?: string;
}

// Eyebrow, title and optional lead. Left-aligned by default.
const SectionHeading: React.FC<SectionHeadingProps> = ({ eyebrow, title, lead, align = 'left', onDark = false, as: Tag = 'h2', className }) => {
  // Pass any `mb-*` class to replace the default spacing under the heading.
  const hasOwnMargin = /(^|\s)!?(?:[a-z0-9]+:)?mb-/.test(className ?? '');
  return (
    <div className={cn('max-w-3xl', !hasOwnMargin && 'mb-10 md:mb-14', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <p className={cn('eyebrow mb-3', onDark && 'text-primary')}>{eyebrow}</p>}
      <Tag className={cn('title-section', onDark ? 'text-white' : 'text-gray-900')}>{title}</Tag>
      {lead && <p className={cn('lead mt-4', onDark ? 'text-white/75' : 'text-gray-600', align === 'center' && 'mx-auto', 'max-w-2xl')}>{lead}</p>}
    </div>
  );
};

export default SectionHeading;
