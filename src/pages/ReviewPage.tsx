import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import PageHero from '../components/PageHero';
import { AnimatedButton } from '../components/ui/animated-button';
import { insertReview } from '../lib/submission-insert';
import { Honeypot } from '../components/Honeypot';
import { houseRanges, modularRange } from '../data/ranges';

const STAR = 'M12 2.5l2.95 6.2 6.8.82-5.02 4.67 1.3 6.71L12 17.6l-6.03 3.3 1.3-6.71L2.25 9.52l6.8-.82L12 2.5z';
const RATING_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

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
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (rating === 0) {
      setError('Choose a star rating before sending.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const { error: submitError } = await insertReview({ name, email, rating, text, house, area, showAs, honeypot });
      if (submitError) throw submitError;
      setSent(true);
      window.scrollTo({ top: 0 });
    } catch (err) {
      console.error('Review submission failed', err);
      setError('Your review could not be sent. Please check your connection and try again, or email it to prefabhomes.uk@gmail.com.');
    } finally {
      setSubmitting(false);
    }
  };

  const active = hovered || rating;

  return (
    <>
      <SEO
        title="Leave a Review"
        description="Bought a home from Prefab Homes? Tell us how it went. Every review is checked by our team before it is published, in your own words."
        url="/review"
      />
      <PageHero
        eyebrow="Reviews"
        title="Tell us how it went"
        lead="If you have bought a home from us, we would like to hear about it. We read every review before it goes on the site, then publish it in your own words, with or without your name."
      />

      <section className="bg-white">
        <div className="site-container section">
          {sent ? (
            <div className="max-w-2xl">
              <h2 className="title-section text-gray-900">Thank you. Your review has been sent.</h2>
              <p className="lead mt-4 text-gray-600">
                Our team checks every review before it appears on the site. We may email you if we need to confirm anything.
              </p>
              <Link to="/" className="btn btn-primary mt-8">
                Back to the homepage
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-2xl space-y-8" noValidate={false}>
              <Honeypot value={honeypot} onChange={setHoneypot} />
              {/* Rating */}
              <fieldset>
                <legend className="field-label">Your rating</legend>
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
                          {value} out of 5, {RATING_WORDS[value]}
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
                  Your review
                </label>
                <textarea
                  id="review-text"
                  required
                  rows={6}
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="What was it like working with us, and how is the home?"
                  className="field"
                />
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="review-house" className="field-label">
                    Which home did you buy? <span className="font-normal text-gray-500">(optional)</span>
                  </label>
                  <select id="review-house" value={house} onChange={(event) => setHouse(event.target.value)} className="field">
                    <option value="">Choose a range</option>
                    {[...houseRanges, modularRange].map((range) => (
                      <option key={range.name} value={range.name}>
                        {range.name}
                      </option>
                    ))}
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="review-area" className="field-label">
                    Town or county <span className="font-normal text-gray-500">(optional)</span>
                  </label>
                  <input
                    id="review-area"
                    type="text"
                    value={area}
                    onChange={(event) => setArea(event.target.value)}
                    placeholder="e.g. Oxfordshire"
                    autoComplete="address-level2"
                    className="field"
                  />
                </div>
                <div>
                  <label htmlFor="review-name" className="field-label">
                    Your name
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
                    Email address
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
                We ask for your name and email only to confirm you are a customer. Your email is never published.
              </p>

              {/* How to show the name */}
              <fieldset>
                <legend className="field-label">How should we show your name?</legend>
                <div className="space-y-3">
                  {[
                    { value: 'anonymous' as const, label: 'Keep me anonymous', hint: 'Shown as "Homeowner" with your town or county if you gave one.' },
                    { value: 'first_name' as const, label: 'Use my first name', hint: 'Shown as your first name with your town or county if you gave one.' },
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
                  I am a Prefab Homes customer and I agree that this review can be published on the Prefab Homes website.
                </span>
              </label>

              {error && (
                <p role="alert" className="text-[0.9375rem] font-medium text-red-600">
                  {error}
                </p>
              )}

              <AnimatedButton type="submit" variant="primary" size="lg" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send Review'}
              </AnimatedButton>
            </form>
          )}
        </div>
      </section>
    </>
  );
};

export default ReviewPage;
