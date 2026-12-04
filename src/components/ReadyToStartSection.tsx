import React from 'react';
import { useRequestModal } from '../contexts/RequestModalContext';
import CtaBand from './CtaBand';

const STATS = [
  { value: '5-7', label: 'Днів монтажу' },
  { value: '10', label: 'Років гарантії' },
];

const ReadyToStartSection: React.FC = () => {
  const { openRequestModal } = useRequestModal();

  return (
    <CtaBand
      title="Готові розпочати?"
      text="Перетворіть ідею на реальність разом із нашою командою: від першої консультації до фінального монтажу супроводжуємо на кожному кроці."
      primary={{ label: 'Записатися на консультацію', href: '/contact' }}
      secondary={{ label: 'Отримати брошуру', onClick: () => openRequestModal({ requestType: 'quote', context: 'Брошура' }) }}
      note="Безкоштовна консультація · Без зобов’язань · Експертний супровід"
    >
      <dl className="mt-8 flex gap-10 border-t border-gray-900/20 pt-6">
        {STATS.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse">
            <dt className="mt-1 text-sm font-medium text-gray-900/75">{stat.label}</dt>
            <dd className="tabular text-4xl font-light tracking-tight text-gray-900 md:text-5xl">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </CtaBand>
  );
};

export default ReadyToStartSection;
