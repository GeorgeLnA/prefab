import React from 'react';
import { cn } from '../../lib/utils';

// A titled block of specification rows or list items, ruled off at the top.
export const SpecGroup: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
  <div className={cn('border-t border-gray-900 pt-5', className)}>
    <h3 className="title-card mb-2 text-gray-900">{title}</h3>
    {children}
  </div>
);

// One label / value line. Renders nothing when there is no value.
export const SpecRow: React.FC<{ label: string; value?: React.ReactNode }> = ({ label, value }) => {
  if (value === undefined || value === null || value === '') return null;
  return (
    <div className="flex flex-col gap-1 border-b border-gray-200 py-3 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
      <dt className="shrink-0 text-gray-600">{label}</dt>
      <dd className="tabular font-medium text-gray-900 sm:text-right">{value}</dd>
    </div>
  );
};

// Small amber square: the list marker used across the house pages.
export const Marker: React.FC<{ muted?: boolean }> = ({ muted = false }) => (
  <span aria-hidden="true" className={cn('mt-[0.6em] h-1.5 w-1.5 shrink-0', muted ? 'bg-gray-400' : 'bg-primary')} />
);

// Plain marked list. `divided` puts a hairline between the items.
export const MarkedList: React.FC<{ items: string[]; divided?: boolean }> = ({ items, divided = false }) => (
  <ul className={cn(!divided && 'space-y-3')}>
    {items.map((item, index) => (
      <li key={index} className={cn('flex items-start gap-3', divided && 'border-b border-gray-200 py-3 last:border-b-0')}>
        <Marker />
        <span className="flex-1 text-gray-800">{item}</span>
      </li>
    ))}
  </ul>
);
