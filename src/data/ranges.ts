import { getHouseTotalAreaSqm, type HouseType } from './houses';
import {
  getHousePrice,
  getLowestPriceForCategory,
  getLowestPriceForModern,
  getLowestPriceForModular,
} from '../lib/skandy-nordy-pricing';
import { formatAreaSqm, formatUsdFromUah } from '../lib/utils';

// The four house ranges shown in the header menu and on the home page.
// "Від" prices come from the per-m² price formulas, so they never drift out of date.

/** Catalog amounts are stored in UAH and shown in USD. */
export const formatPrice = (amountUah: number) => formatUsdFromUah(amountUah);

/** Displayed price of one house (series formula, shown in USD). */
export const housePrice = (house: HouseType) => formatUsdFromUah(getHousePrice(house));

/** Displayed total floor area of one house, in m². */
export const houseArea = (house: HouseType) => formatAreaSqm(getHouseTotalAreaSqm(house));

const safe = (read: () => number): number | null => {
  const value = read();
  return Number.isFinite(value) && value > 0 ? value : null;
};

// Descriptions are kept short on purpose: each one sits on a single line under its card.
export interface HouseRange {
  name: string;
  path: string;
  image: string;
  description: string;
  /** Lowest price in the range, in UAH (format with {@link formatPrice}). */
  from: number | null;
}

export const houseRanges: HouseRange[] = [
  {
    name: 'Nordy',
    path: '/skandy-nordy',
    image: '/NORDY/NORDY 35_1.2F 4K.jpg',
    description: 'Північна елегантність і затишок.',
    from: safe(() => getLowestPriceForCategory('NORDY')),
  },
  {
    name: 'Skandy',
    path: '/skandy',
    image: '/SKANDY/SKANDY 120_ 1. 4K Large.jpeg',
    description: 'Енергоефективні SIP-будинки.',
    from: safe(() => getLowestPriceForCategory('MOBILE')),
  },
  {
    name: 'Modern',
    path: '/modern',
    image: '/MODERN/1 2K (2) Large.jpeg',
    description: 'Стриманий сучасний дизайн.',
    from: safe(getLowestPriceForModern),
  },
];

export const modularRange: HouseRange = {
  name: 'Modular',
  path: '/modular',
  image: '/MODULAR/x23/snapedit_1697572431807 Large.jpeg',
  description: 'Спроєктуйте свій дім із модулів.',
  from: safe(getLowestPriceForModular),
};
