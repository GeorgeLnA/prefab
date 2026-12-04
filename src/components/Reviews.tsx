import React from 'react';
import { Link } from 'react-router-dom';
import { reviews, reviewSummary, formatReviewDate, type Review } from '../data/reviews';
import SectionHeading from './SectionHeading';
import Stars from './Stars';
import { pluralUk } from '../lib/plural';

// Shown only while developing, so the layout can be seen before any real review exists.
// These never reach the live site: a production build with an empty list renders nothing.
const LAYOUT_PLACEHOLDERS: Review[] = import.meta.env.DEV
  ? [
      { rating: 5, text: 'Тут з’являться слова клієнта.', attribution: 'Підпис, який обрав клієнт', house: 'Модель будинку', date: '2027-01' },
      {
        rating: 4.5,
        text: 'Відгук може бути будь-якої довжини. Довший просто займає більше місця; нічого не обрізається і не скорочується.',
        attribution: 'Підпис, який обрав клієнт',
        house: 'Модель будинку',
        date: '2027-01',
      },
      { rating: 4, text: 'Тут з’являться слова клієнта.', attribution: 'Підпис, який обрав клієнт', date: '2027-01' },
    ]
  : [];

interface ReviewsProps {
  /** `home` shows the three most recent with a link to the rest; `full` lists every review. */
  variant?: 'home' | 'full';
}

const ReviewItem: React.FC<{ review: Review }> = ({ review }) => (
  <figure className="break-inside-avoid border-t border-gray-200 py-6 md:py-8">
    <div className="flex items-center gap-3">
      <Stars rating={review.rating} />
      <span className="tabular text-sm font-semibold text-gray-900">{review.rating.toFixed(1)}</span>
    </div>
    <blockquote className="mt-4 text-[1.0625rem] leading-relaxed text-gray-800">
      <p>{review.text}</p>
    </blockquote>
    <figcaption className="mt-5 text-sm text-gray-600">
      <span className="font-semibold text-gray-900">{review.attribution}</span>
      <span className="tabular">
        {review.house ? ` · ${review.house}` : ''} · {formatReviewDate(review.date)}
      </span>
    </figcaption>
  </figure>
);

const Reviews: React.FC<ReviewsProps> = ({ variant = 'home' }) => {
  const isPlaceholder = reviews.length === 0;
  if (isPlaceholder && !import.meta.env.DEV) return null;

  const list = isPlaceholder ? LAYOUT_PLACEHOLDERS : [...reviews].sort((a, b) => b.date.localeCompare(a.date));
  const shown = variant === 'home' ? list.slice(0, 3) : list;
  const summary = isPlaceholder ? null : reviewSummary();

  return (
    <section id="reviews" className="border-t border-gray-200 bg-white">
      <div className="site-container section">
        {import.meta.env.DEV && isPlaceholder && (
          <p className="mb-8 rounded-lg border border-dashed border-gray-400 px-4 py-3 text-sm text-gray-700">
            Лише попередній перегляд макета. Це заглушки, а не відгуки; на робочому сайті весь розділ прихований, доки
            справжні відгуки не додані в <code className="font-semibold">src/data/reviews.ts</code>.
          </p>
        )}

        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-6 md:mb-14">
          <SectionHeading
            eyebrow="Відгуки"
            title="Що кажуть наші клієнти"
            lead={variant === 'full' ? 'Кожен відгук тут написав клієнт Prefab Homes, і ми публікуємо його словами автора.' : undefined}
            className="mb-0"
          />
          {summary && (
            <div className="flex items-center gap-4">
              <span className="tabular text-5xl font-light tracking-tight text-gray-900">{summary.average.toFixed(1)}</span>
              <div>
                <Stars rating={summary.average} />
                <p className="tabular mt-1 text-sm text-gray-600">
                  {summary.count} {pluralUk(summary.count, 'відгук', 'відгуки', 'відгуків')}
                </p>
              </div>
            </div>
          )}
        </div>

        {variant === 'home' ? (
          <div className="grid gap-x-10 md:grid-cols-3 lg:gap-x-14">
            {shown.map((review, index) => (
              <ReviewItem key={`${review.date}-${index}`} review={review} />
            ))}
          </div>
        ) : (
          <div className="gap-x-10 md:columns-2 lg:columns-3 lg:gap-x-14">
            {shown.map((review, index) => (
              <ReviewItem key={`${review.date}-${index}`} review={review} />
            ))}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-gray-200 pt-6">
          {variant === 'home' && list.length > 3 && (
            <Link to="/gallery#reviews" className="link-arrow text-[0.9375rem]">
              Усі відгуки ({list.length})
            </Link>
          )}
          <Link to="/review" className="link-arrow text-[0.9375rem]">
            Купили в нас будинок? Залиште відгук
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Reviews;
