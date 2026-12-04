import React from 'react';
import { Link } from 'react-router-dom';
import { houseRanges, formatPrice } from '../data/ranges';
import { focalFor } from '../data/focal';
import SectionHeading from './SectionHeading';
import Strengths from './Strengths';

const HouseTypes: React.FC = () => {
  return (
    <>
      {/* House ranges */}
      <section className="bg-white">
        <div className="site-container section">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 md:mb-14">
            <SectionHeading eyebrow="Типи будинків" title="Категорії будинків" className="mb-0 md:mb-0" />
            <Link to="/designs" className="link-arrow">
              Усі проєкти
            </Link>
          </div>

          <ul className="grid gap-x-8 gap-y-12 md:grid-cols-3">
            {houseRanges.map((range) => (
              <li key={range.name}>
                <Link to={range.path} className="group block" data-house-type={range.name.toLowerCase()}>
                  <div className="aspect-[3/2] overflow-hidden rounded-xl bg-gray-100">
                    <img
                      src={range.image}
                      alt={`Серія ${range.name} — екстер’єр модульного будинку`}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
                      style={{ objectPosition: focalFor(range.image) }}
                    />
                  </div>
                  <div className="mt-5 flex items-baseline justify-between gap-4 border-b border-gray-300 pb-4">
                    <h3 className="text-2xl font-light tracking-tight text-gray-900 md:text-[1.75rem]">{range.name}</h3>
                    {range.from !== null && (
                      <span className="tabular whitespace-nowrap text-[0.9375rem] font-semibold text-gray-900" data-house-type-price>
                        Від {formatPrice(range.from)}
                      </span>
                    )}
                  </div>
                  <p className="mt-4 text-[0.9375rem] text-gray-600 lg:truncate">{range.description}</p>
                  <span className="link-arrow mt-4 text-[0.9375rem]">Переглянути моделі</span>
                </Link>
              </li>
            ))}
          </ul>

          {/* Why prefab, in one slim strip under the ranges */}
          <Strengths className="mt-12 md:mt-16" />
        </div>
      </section>
    </>
  );
};

export default HouseTypes;
