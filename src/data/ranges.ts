import { houseData } from './houses';

// The four house ranges shown in the header menu and on the home page.
// "From" prices are read from the house data so they never drift out of date.

const lowestPrice = (namePrefix: string): number | null => {
  const prices = houseData
    .filter((house) => house.name.toUpperCase().startsWith(namePrefix))
    .map((house) => house.price)
    .filter((price) => price > 0);
  return prices.length ? Math.min(...prices) : null;
};

export const formatGBP = (amount: number) => `£${amount.toLocaleString('en-GB')}`;

// Descriptions are kept short on purpose: each one sits on a single line under its card.
export interface HouseRange {
  name: string;
  path: string;
  image: string;
  description: string;
  from: number | null;
}

export const houseRanges: HouseRange[] = [
  {
    name: 'Nordy',
    path: '/skandy-nordy',
    image: '/NORDY/NORDY 35_1.2F 4K.jpg',
    description: 'Nordic elegance and comfort.',
    from: lowestPrice('NORDY'),
  },
  {
    name: 'Skandy',
    path: '/skandy',
    image: '/SKANDY/SKANDY 120_ 1. 4K Large.jpeg',
    description: 'Energy-efficient SIP homes.',
    from: lowestPrice('SKANDY'),
  },
  {
    name: 'Modern',
    path: '/modern',
    image: '/MODERN/1 2K (2) Large.jpeg',
    description: 'Sleek, cutting-edge design.',
    from: lowestPrice('MODERN '),
  },
];

export const modularRange: HouseRange = {
  name: 'Modular',
  path: '/modular',
  image: '/MODULAR/x23/snapedit_1697572431807 Large.jpeg',
  description: 'Design your own with our modular system.',
  from: lowestPrice('MODULAR'),
};
