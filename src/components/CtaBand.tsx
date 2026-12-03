import React from 'react';
import { AnimatedButton } from './ui/animated-button';

interface CtaAction {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface CtaBandProps {
  title: React.ReactNode;
  text?: React.ReactNode;
  primary: CtaAction;
  secondary?: CtaAction;
  /** Small print under the buttons. */
  note?: string;
  children?: React.ReactNode;
}

// The amber closing band. One per page, at the bottom. Text is always charcoal on amber.
const CtaBand: React.FC<CtaBandProps> = ({ title, text, primary, secondary, note, children }) => {
  return (
    <section className="bg-primary text-gray-900">
      <div className="site-container py-16 md:py-20">
        <div className="grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="title-section text-gray-900">{title}</h2>
            {text && <p className="lead mt-4 max-w-xl text-gray-900/80">{text}</p>}
            {children}
          </div>
          <div className="lg:justify-self-end">
            <div className="flex flex-wrap gap-3">
              <AnimatedButton
                asLink={Boolean(primary.href)}
                href={primary.href}
                onClick={primary.onClick}
                variant="greyToWhite"
                size="lg"
              >
                {primary.label}
              </AnimatedButton>
              {secondary && (
                <AnimatedButton
                  asLink={Boolean(secondary.href)}
                  href={secondary.href}
                  onClick={secondary.onClick}
                  variant="whiteToGrey"
                  size="lg"
                >
                  {secondary.label}
                </AnimatedButton>
              )}
            </div>
            {note && <p className="mt-4 text-sm text-gray-900/70">{note}</p>}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CtaBand;
