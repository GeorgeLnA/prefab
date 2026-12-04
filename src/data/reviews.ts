// Customer reviews shown on the home page and the gallery page.
//
// Only genuine reviews from real customers go in this list. Invented reviews are misleading
// advertising (unlawful under Ukrainian consumer-protection and advertising law, and in the UK
// under the Digital Markets, Competition and Consumers Act 2024).
//
// Nothing a customer sends is ever published automatically. How a review gets here:
//   1. Send a customer the link to /review. Their review comes to you first: it lands in
//      the Admin inbox with a "review" badge and in the notification email. It includes
//      the rating, the home, and the name line they agreed to ("Show as").
//   2. Check it is from a real customer.
//   3. Add it to the list below exactly as they wrote it, using that "Show as" line as
//      the attribution. Only then does it appear on the site.
//
// While the list is empty both review sections stay hidden on the live site.

export interface Review {
  /** 1 to 5, halves allowed. */
  rating: number;
  /** The customer's own words, unedited apart from typos they would want fixed. */
  text: string;
  /** How the customer agreed to be shown, e.g. "Власник будинку, Київщина". */
  attribution: string;
  /** The home they bought, e.g. "Nordy 35". Optional. */
  house?: string;
  /** Month the review was received, as YYYY-MM. */
  date: string;
}

export const reviews: Review[] = [];

export const reviewSummary = (list: Review[] = reviews) => {
  if (list.length === 0) return null;
  const average = list.reduce((sum, review) => sum + review.rating, 0) / list.length;
  return { average: Math.round(average * 10) / 10, count: list.length };
};

export const formatReviewDate = (date: string) => {
  const [year, month] = date.split('-').map(Number);
  if (!year || !month) return date;
  return new Date(year, month - 1, 1).toLocaleDateString('uk-UA', { month: 'long', year: 'numeric' });
};
