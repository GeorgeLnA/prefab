import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import PageHero from '../components/PageHero';
import { AnimatedButton } from '../components/ui/animated-button';
import { insertReview } from '../lib/submission-insert';
import { houseRanges, modularRange } from '../data/ranges';
import { SITE_EMAIL } from '../lib/utils';

const STAR = 'M12 2.5l2.95 6.2 6.8.82-5.02 4.67 1.3 6.71L12 17.6l-6.03 3.3 1.3-6.71L2.25 9.52l6.8-.82L12 2.5z';
const RATING_WORDS = ['', 'Погано', 'Задовільно', 'Добре', 'Дуже добре', 'Відмінно'];

// Where a customer leaves a review. Nothing is published from here: the review goes to the
// team, who check it and add it to src/data/reviews.ts.
const ReviewPage: React.FC = () => {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [text, setText] = useState('');
  const [house, setHouse] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [area, setArea] = useState('');
  const [showAs, setShowAs] = useState<'anonymous' | 'first_name'>('anonymous');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rating === 0) {
      setError('Перед надсиланням оберіть оцінку.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const { error: submitError } = await insertReview({ name, email, rating, text, house, area, showAs });
      if (submitError) throw submitError;
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch (err) {
      console.error('Review submission failed', err);
      setError(`Не вдалося надіслати відгук. Перевірте з’єднання та спробуйте ще раз або надішліть його на ${SITE_EMAIL}.`);
    } finally {
      setSubmitting(false);
    }
  };

  const active = hovered || rating;

  return (
    <>
      <SEO
        title="Залишити відгук"
        description="Купили будинок у Prefab Homes? Розкажіть, як усе пройшло. Наша команда перевіряє кожен відгук перед публікацією та публікує його вашими словами."
        url="/review"
      />
      <PageHero
        eyebrow="Відгуки"
        title="Розкажіть, як усе пройшло"
        lead="Якщо ви купили в нас будинок, нам важлива ваша думка. Ми читаємо кожен відгук перед публікацією і публікуємо його вашими словами — з ім’ям або без."
      />

      <section className="bg-white">
        <div className="site-container section">
          {sent ? (
            <div className="max-w-2xl">
              <h2 className="title-section text-gray-900">Дякуємо! Ваш відгук надіслано.</h2>
              <p className="lead mt-4 text-gray-600">
                Наша команда перевіряє кожен відгук перед появою на сайті. Якщо щось потрібно уточнити, ми напишемо вам на пошту.
              </p>
              <Link to="/" className="btn btn-primary mt-8">
                На головну
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-2xl space-y-8" noValidate={false}>
              {/* Rating */}
              <fieldset>
                <legend className="field-label">Ваша оцінка</legend>
                <div className="flex items-center gap-4">
                  <div className="flex" onMouseLeave={() => setHovered(0)}>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <label key={value} className="cursor-pointer p-1" onMouseEnter={() => setHovered(value)}>
                        <input
                          type="radio"
                          name="rating"
                          value={value}
                          checked={rating === value}
                          onChange={() => {
                            setRating(value);
                            setError(null);
                          }}
                          className="peer sr-only"
                        />
                        <svg
                          className={`h-9 w-9 rounded transition-colors duration-150 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-900 ${
                            value <= active ? 'text-primary' : 'text-gray-300'
                          }`}
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d={STAR} />
                        </svg>
                        <span className="sr-only">
                          {value} з 5, {RATING_WORDS[value]}
                        </span>
                      </label>
                    ))}
                  </div>
                  <span className="text-[0.9375rem] font-medium text-gray-700" aria-live="polite">
                    {active ? RATING_WORDS[active] : ''}
                  </span>
                </div>
              </fieldset>

              {/* Review */}
              <div>
                <label htmlFor="review-text" className="field-label">
                  Ваш відгук
                </label>
                <textarea
                  id="review-text"
                  required
                  rows={6}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="Як вам працювалося з нами і як вам будинок?"
                  className="field"
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="review-house" className="field-label">
                    Який будинок ви придбали? <span className="font-normal text-gray-500">(необов’язково)</span>
                  </label>
                  <select id="review-house" value={house} onChange={(event) => setHouse(event.target.value)} className="field">
                    <option value="">Оберіть серію</option>
                    {[...houseRanges, modularRange].map((range) => (
                      <option key={range.name} value={range.name}>
                        {range.name}
                      </option>
                    ))}
                    <option value="Інше">Інше</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="review-area" className="field-label">
                    Місто або область <span className="font-normal text-gray-500">(необов’язково)</span>
                  </label>
                  <input
                    id="review-area"
                    type="text"
                    value={area}
                    onChange={(event) => setArea(event.target.value)}
                    placeholder="напр. Київська область"
                    autoComplete="address-level2"
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="review-name" className="field-label">
                    Ваше ім’я
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="review-email" className="field-label">
                    Електронна пошта
                  </label>
                  <input
                    id="review-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    className="field"
                  />
                </div>
              </div>
              <p className="!mt-3 text-sm text-gray-600">
                Ім’я та пошта потрібні лише для того, щоб підтвердити, що ви наш клієнт. Пошту ми ніколи не публікуємо.
              </p>

              {/* How to show the name */}
              <fieldset>
                <legend className="field-label">Як показати ваше ім’я?</legend>
                <div className="space-y-3">
                  {[
                    { value: 'anonymous' as const, label: 'Анонімно', hint: 'Підпис «Власник будинку» та ваше місто чи область, якщо ви їх вказали.' },
                    { value: 'first_name' as const, label: 'З моїм ім’ям', hint: 'Підпис — ваше ім’я та місто чи область, якщо ви їх вказали.' },
                  ].map((option) => (
                    <label key={option.value} className="flex cursor-pointer items-start gap-3">
                      <input
                        type="radio"
                        name="show-as"
                        value={option.value}
                        checked={showAs === option.value}
                        onChange={() => setShowAs(option.value)}
                        className="mt-1 h-4 w-4 accent-gray-900"
                      />
                      <span>
                        <span className="block font-medium text-gray-900">{option.label}</span>
                        <span className="block text-sm text-gray-600">{option.hint}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="flex cursor-pointer items-start gap-3 border-t border-gray-200 pt-6">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(event) => setConsent(event.target.checked)}
                  className="mt-1 h-4 w-4 accent-gray-900"
                />
                <span className="text-gray-800">
                  Я клієнт Prefab Homes і погоджуюся, що цей відгук може бути опублікований на сайті Prefab Homes.
                </span>
              </label>

              {error && (
                <p role="alert" className="text-[0.9375rem] font-medium text-red-600">
                  {error}
                </p>
              )}

              <AnimatedButton type="submit" variant="primary" size="lg" disabled={submitting}>
                {submitting ? 'Надсилання…' : 'Надіслати відгук'}
              </AnimatedButton>
            </form>
          )}
        </div>
      </section>
    </>
  );
};

export default ReviewPage;
