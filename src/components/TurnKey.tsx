import React from 'react';
import { AnimatedButton } from './ui/animated-button';
import SectionHeading from './SectionHeading';
import { focalFor } from '../data/focal';

const FEATURES = [
  {
    title: 'Автоматизація дому',
    text: 'Керуйте освітленням, мікрокліматом та іншим зі смартфона чи голосового помічника.',
    icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  },
  {
    title: 'Енергоефективність',
    text: 'Ефективні рішення, розумні термостати та готовність до сонячних панелей.',
    icon: 'M13 10V3L4 14h7v7l9-11h-7z',
  },
  {
    title: 'Безпека',
    text: 'Розумні замки, камери та сенсори для вашого спокою.',
    icon: 'M9 12l2 2 4-4m5.6-4A12 12 0 0112 2.9 12 12 0 013.4 6 12 12 0 003 9c0 5.6 3.8 10.3 9 11.6 5.2-1.3 9-6 9-11.6 0-1-.1-2-.4-3z',
  },
  {
    title: 'Голос і застосунки',
    text: 'Сумісність з Alexa, Google Home та мобільними застосунками.',
    icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  },
];

const SmartChoice: React.FC = () => {
  return (
    <section id="smart-choice" className="on-dark bg-gray-900 text-white">
      <div className="site-container section">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-stretch lg:gap-16">
          <div>
            <SectionHeading
              onDark
              eyebrow="Розумний дім"
              title="Розумний вибір для сучасного життя"
              lead="Майбутнє житла: автоматизація, енергоефективність та інтегрована безпека. Кожен проєкт — розумний, стійкий і зручний у керуванні."
            />
            <dl className="grid gap-x-10 border-b border-white/15 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <div key={feature.title} className="border-t border-white/15 py-5">
                  <dt className="flex items-center gap-3 text-base font-semibold text-white">
                    <svg className="h-5 w-5 shrink-0 text-primary" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d={feature.icon} />
                    </svg>
                    {feature.title}
                  </dt>
                  <dd className="mt-2 text-[0.9375rem] leading-relaxed text-white/70">{feature.text}</dd>
                </div>
              ))}
            </dl>
            <AnimatedButton asLink href="/contact" variant="yellow" className="mt-8">
              Замовити демо розумного дому
            </AnimatedButton>
          </div>

          <div className="min-h-[320px] overflow-hidden rounded-xl bg-gray-800 lg:min-h-0">
            <img
              src="/SKANDY/SK120F 5 Large.jpeg"
              alt="Будинок Skandy у сутінках з увімкненим світлом"
              loading="lazy"
              className="h-full w-full object-cover"
              style={{ objectPosition: focalFor('/SKANDY/SK120F 5 Large.jpeg') }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default SmartChoice;
