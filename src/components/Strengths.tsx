import React from 'react';
import { cn } from '../lib/utils';

// Simple line icons drawn on a 24px grid, all with the same weight.
const STRENGTHS: { title: string; text: string; icon: React.ReactNode }[] = [
  {
    title: 'Енергоефективність',
    text: 'Менші витрати на опалення.',
    icon: <path d="M13 2.75 5 13.5h6.25L10.5 21.25 19 10.5h-6.5L13 2.75Z" />,
  },
  {
    title: 'Монтаж за лічені дні',
    text: 'Швидка й точна збірка.',
    icon: (
      <>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M8 3v4M16 3v4M3.5 10h17M9 15.25l2.1 2.1 3.9-4.1" />
      </>
    ),
  },
  {
    title: 'Екологічність',
    text: 'Відповідальні матеріали.',
    icon: <path d="M4.5 19.5c0-8.5 5-13.5 15-14.5.3 9.3-4.2 14.5-11.5 14.5-1.3 0-2.4-.2-3.5-.6Zm0 0c1.9-4.3 5-7.4 9.5-9.5" />,
  },
];

// What sets the homes apart, as one slim strip: three points side by side, each with its
// icon on a small amber tile. It sits inside the house categories section on the home page.
const Strengths: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <dl
      aria-label="Чому модульні будинки"
      className={cn(
        'grid divide-y divide-gray-200 overflow-hidden rounded-2xl border border-gray-200 bg-white md:grid-cols-3 md:divide-x md:divide-y-0',
        className,
      )}
    >
      {STRENGTHS.map((item) => (
        <div key={item.title} className="flex items-center gap-4 px-5 py-4 lg:px-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-gray-900">
            <svg
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              {item.icon}
            </svg>
          </div>
          <div className="min-w-0">
            <dt className="text-[0.9375rem] font-semibold leading-tight text-gray-900">{item.title}</dt>
            <dd className="mt-1 text-sm leading-snug text-gray-600">{item.text}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
};

export default Strengths;
