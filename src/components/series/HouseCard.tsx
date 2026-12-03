import React from 'react';
import { Link } from 'react-router-dom';
import type { HouseType } from '../../data/houses';
import { formatGBP } from '../../data/ranges';
import { focalFor } from '../../data/focal';

interface HouseCardProps {
  house: HouseType;
  imageAlt?: string;
  /** CSS object-position for renders whose subject sits off-centre. */
  imagePosition?: string;
  /**
   * A second link under the card (e.g. "Schedule Consultation"). When set it replaces the
   * "View Details" cue. It sits outside the card link, so no link is nested in another.
   */
  action?: { label: string; to: string };
}

// One house in a grid, in the same pattern as the home page: photo, name and price on one
// baseline with a hairline under it, then size and type. The whole card opens the house.
const HouseCard: React.FC<HouseCardProps> = ({ house, imageAlt, imagePosition, action }) => {
  return (
    <div className="flex h-full flex-col items-start">
      <Link to={`/house/${house.slug}`} className="group block w-full">
        <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
          <img
            src={house.imageUrl}
            alt={imageAlt ?? house.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
            style={{ objectPosition: imagePosition ?? focalFor(house.imageUrl) }}
          />
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-gray-200 pb-3">
          <h3 className="min-w-0 text-xl font-light tracking-tight text-gray-900">{house.name}</h3>
          <span className="tabular whitespace-nowrap text-base font-semibold text-gray-900">{formatGBP(house.price)}</span>
        </div>
        <p className="tabular mt-3 text-[0.9375rem] text-gray-600">
          {house.squareFeet.toLocaleString('en-GB')} ft² · {house.type}
        </p>
        {!action && <span className="link-arrow mt-3 text-[0.9375rem]">View Details</span>}
      </Link>
      {action && (
        <Link to={action.to} className="link-arrow mt-3 text-[0.9375rem]">
          {action.label}
        </Link>
      )}
    </div>
  );
};

export default HouseCard;
