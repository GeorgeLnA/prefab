import React from 'react';
import { Link } from 'react-router-dom';
import { houseData } from '../data/houses';
import { housePrice, houseArea } from '../data/ranges';
import { pluralUk } from '../lib/plural';
import { focalFor } from '../data/focal';
import { useRequestModal } from '../contexts/RequestModalContext';
import { AnimatedButton } from './ui/animated-button';
import SectionHeading from './SectionHeading';

const IN_STOCK = ['NORDY 35', 'NORDY 65'];

// Homes that are built and waiting: the fastest route to a finished house.
const HouseDesigns: React.FC = () => {
  const { openRequestModal } = useRequestModal();
  const inStockHouses = houseData.filter((house) => IN_STOCK.includes(house.name));

  return (
    <section id="designs" className="bg-white">
      <div className="site-container section">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow={`${inStockHouses.length} ${pluralUk(inStockHouses.length, 'модель', 'моделі', 'моделей')} на складі`}
              title={<>Готові <span className="whitespace-nowrap">7-денні</span> будинки</>}
              lead="Ці моделі є на складі — швидка доставка, монтаж і завершення робіт на вашій ділянці."
              className="mb-8 md:mb-8"
            />
            <AnimatedButton
              variant="primary"
              onClick={() => openRequestModal({ requestType: 'quote', context: 'Бронювання 7-денного будинку' })}
            >
              Забронювати 7-денний будинок
            </AnimatedButton>
          </div>

          <ul className="grid gap-6 sm:grid-cols-2 lg:gap-8">
            {inStockHouses.map((house) => (
              <li key={house.slug}>
                <Link to={`/house/${house.slug}`} className="group block">
                  <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
                    <img
                      src={house.imageUrl}
                      alt={house.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                      style={{ objectPosition: focalFor(house.imageUrl) }}
                    />
                    <span className="absolute left-3 top-3 rounded bg-primary px-2.5 py-1 text-xs font-semibold uppercase tracking-label text-gray-900">
                      На складі
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-4 border-b border-gray-200 pb-3">
                    <h3 className="text-xl font-light tracking-tight text-gray-900">{house.name}</h3>
                    <span className="tabular whitespace-nowrap text-base font-semibold text-gray-900">{housePrice(house)}</span>
                  </div>
                  <p className="tabular mt-3 text-[0.9375rem] text-gray-600">
                    {houseArea(house)} · {house.type}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default HouseDesigns;
