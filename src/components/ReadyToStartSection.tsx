import React from 'react';
import { useRequestModal } from '../contexts/RequestModalContext';
import CtaBand from './CtaBand';

const STATS = [
  { value: '5-7', label: 'Days Assembly' },
  { value: '10', label: 'Year Warranty' },
];

const ReadyToStartSection: React.FC = () => {
  const { openRequestModal } = useRequestModal();

  return (
    <CtaBand
      title="Ready to Start Your Journey?"
      text="Transform your vision into reality with our expert team. From initial consultation to final assembly, we're here to guide you every step of the way."
      primary={{ label: 'Schedule Consultation', href: '/contact' }}
      secondary={{ label: 'Request Brochure', onClick: () => openRequestModal({ requestType: 'quote', context: 'Brochure' }) }}
      note="Free consultation · No obligation · Expert guidance"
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
