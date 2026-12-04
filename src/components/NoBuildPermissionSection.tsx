import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatedButton } from './ui/animated-button';
import SectionHeading from './SectionHeading';
import { focalFor } from '../data/focal';

const NoBuildPermissionSection: React.FC = () => {
  return (
    <section className="bg-white">
      <div className="site-container section">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:items-center lg:gap-16">
          <Link to="/skandy-nordy" className="group block overflow-hidden rounded-xl bg-gray-100" aria-label="Переглянути серію Nordy">
            <img
              src="/nordy-42-3d-1.jpg"
              alt="Транспортований будинок Nordy з критою терасою"
              loading="lazy"
              className="aspect-[16/9] h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]"
              style={{ objectPosition: focalFor('/nordy-42-3d-1.jpg') }}
            />
          </Link>
          <div>
            <SectionHeading
              eyebrow="Nordy"
              title="Будинки без буддозволу"
              lead="Частина конструкцій може бути змонтована без містобудівного дозволу — залежно від умов ділянки та призначення об’єкта."
              className="mb-6 md:mb-6"
            />
            <p className="text-gray-600">
              Транспортовані, демонтовані будинки для гнучкого додаткового використання. У певних випадках будівельний дозвіл може не знадобитися залежно від ділянки та призначення.
            </p>
            <AnimatedButton asLink href="/skandy-nordy" variant="primary" className="mt-8">
              Дивитися більше
            </AnimatedButton>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NoBuildPermissionSection;
