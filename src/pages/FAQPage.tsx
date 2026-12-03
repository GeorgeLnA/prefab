import React, { useState } from 'react';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import { AnimatedButton } from '../components/ui/animated-button';
import PageHero from '../components/PageHero';

const FAQPage: React.FC = () => {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  const faqCategories = [
    {
      title: "General Questions",
      faqs: [
        {
          question: "What are prefab homes?",
          answer: "Prefab homes are houses that are manufactured in a factory setting and then transported to the building site for assembly. They offer superior quality control, faster construction times, and often better energy efficiency compared to traditional on-site construction."
        },
        {
          question: "How long does it take to build a prefab home?",
          answer: "Our prefab homes typically take 6-8 weeks to manufacture in our factory, with on-site assembly completed in just 3-5 days. The total timeline from order to move-in is usually 10-12 weeks, depending on site preparation and customization requirements."
        },
        {
          question: "Are prefab homes as durable as traditional homes?",
          answer: "Yes, our prefab homes are built to the same or higher standards as traditional homes. They're constructed using advanced materials like SIPs (Structural Insulated Panels) and are designed to meet or exceed all UK building codes and standards."
        },
        {
          question: "Can I customize my prefab home?",
          answer: "Absolutely! We offer extensive customization options including layout modifications, finish selections, energy upgrades, and smart home integrations. Our design team works with you to create a home that perfectly fits your needs and preferences."
        }
      ]
    },
    {
      title: "Design & Construction",
      faqs: [
        {
          question: "What is SIP construction?",
          answer: "SIP (Structural Insulated Panel) construction uses panels made of an insulating foam core sandwiched between two structural boards. This creates incredibly strong, energy-efficient walls that provide superior insulation and faster assembly times."
        },
        {
          question: "What house types do you offer?",
          answer: "We offer five main house types: Modular Home (flexible, expandable designs), Nordy (Scandinavian-inspired minimalist), Smart (advanced home automation), Modern (contemporary aesthetics), and Modern-B (bold architectural elements)."
        },
        {
          question: "Do you provide architectural services?",
          answer: "Yes, we have an in-house team of architects and designers who work with you to create custom designs or modify our existing models to meet your specific requirements and site conditions."
        },
        {
          question: "What's included in a turnkey package?",
          answer: "Our turnkey packages include complete structural shell, premium insulation, triple-glazed windows, mechanical ventilation, fitted kitchen, bathroom suites, flooring, smart home systems, and professional installation with commissioning."
        }
      ]
    },
    {
      title: "Energy Efficiency",
      faqs: [
        {
          question: "What energy rating do your homes achieve?",
          answer: "All our homes are designed to be highly energy efficient and many are Passive House certified. This means extremely low energy consumption for heating and cooling, resulting in minimal utility bills."
        },
        {
          question: "How much can I save on energy bills?",
          answer: "Our clients typically report 50-90% savings on heating and cooling costs compared to traditional homes. Annual energy costs are often as low as £400-600 for a complete home."
        },
        {
          question: "Do you offer solar panel integration?",
          answer: "Yes, all our homes are pre-wired for solar panel installation. We can include solar panels, battery storage, and EV charging stations as part of your energy package."
        },
        {
          question: "What heating systems do you use?",
          answer: "We primarily use air-source heat pumps with underfloor heating systems, combined with mechanical ventilation with heat recovery (MVHR) for optimal comfort and efficiency."
        }
      ]
    },
    {
      title: "Pricing & Process",
      faqs: [
        {
          question: "What's the price range for your homes?",
          answer: "Our homes start from £275,000 for Modular Home designs and go up to £395,000+ for larger Nordy models. Final pricing depends on size, customization, site conditions, and finish selections."
        },
        {
          question: "What's included in the base price?",
          answer: "Base prices include the complete structural package, standard finishes, basic mechanical systems, and standard assembly. Site preparation, utilities connections, and premium upgrades are additional."
        },
        {
          question: "Do you offer financing options?",
          answer: "We work with several financing partners to help make your prefab home affordable. We can connect you with lenders who specialize in prefab construction loans and mortgages."
        },
        {
          question: "What's the payment schedule?",
          answer: "Typically, we require a 10% deposit to begin design, 40% at manufacturing start, 40% at delivery, and 10% upon completion. Payment schedules can be customized based on your financing arrangements."
        }
      ]
    },
    {
      title: "Installation & Warranty",
      faqs: [
        {
          question: "Do you handle site preparation?",
          answer: "We can coordinate site preparation including foundation work, utilities connections, and access roads. We work with trusted local contractors to ensure everything is ready for your home's arrival."
        },
        {
          question: "What warranty do you provide?",
          answer: "We provide a comprehensive 10-year structural warranty, 2-year warranty on mechanical systems, and 1-year warranty on finishes. Extended warranty options are available for additional peace of mind."
        },
        {
          question: "What happens if there's an issue after installation?",
          answer: "We provide comprehensive after-sales support including a dedicated customer service team, maintenance guidance, and prompt response to any warranty issues that may arise."
        },
        {
          question: "Do you service areas outside the UK?",
          answer: "Currently, we focus on the UK market to ensure the highest quality service and support. We're exploring expansion opportunities and may serve additional markets in the future."
        }
      ]
    }
  ];

  return (
    <>
      <SEO
        title="Frequently Asked Questions"
        description="FAQ: prefab homes UK, construction, energy efficiency, pricing, warranties. Oxford, London, Oxfordshire. Common questions about prefabricated houses."
        url="/faq"
        keywords={buildKeywords('prefab homes FAQ UK, prefabricated house questions Oxford London, modular home FAQ, prefab construction pricing warranties')}
      />
      <div className="bg-white">
        <PageHero
          eyebrow="Frequently asked questions"
          title="Everything You Need to Know"
          lead="Find answers to the most common questions about our prefab homes, construction process, and services."
        />

        {/* FAQ Content */}
        <section className="bg-white">
          <div className="site-container section">
            {faqCategories.map((category, categoryIndex) => (
              <div
                key={categoryIndex}
                className="grid grid-cols-1 gap-x-16 gap-y-6 border-t border-gray-900 pb-16 pt-8 last:pb-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]"
              >
                <h2 className="title-card text-gray-900 lg:sticky lg:top-28 lg:self-start lg:text-xl">
                  {category.title}
                </h2>

                <div className="min-w-0 divide-y divide-gray-200 lg:-mt-5">
                  {category.faqs.map((faq, faqIndex) => {
                    const globalIndex = categoryIndex * 100 + faqIndex;
                    const isOpen = openFAQ === globalIndex;
                    const buttonId = `faq-question-${globalIndex}`;
                    const panelId = `faq-answer-${globalIndex}`;
                    return (
                      <div key={faqIndex}>
                        <h3 className="m-0">
                          <button
                            type="button"
                            id={buttonId}
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => toggleFAQ(globalIndex)}
                            className="group flex w-full items-center justify-between gap-6 py-5 text-left"
                          >
                            <span
                              className={`text-base leading-snug transition-colors duration-200 ${
                                isOpen ? 'font-semibold text-gray-900' : 'font-medium text-gray-800 group-hover:text-gray-900'
                              }`}
                            >
                              {faq.question}
                            </span>
                            <span
                              aria-hidden="true"
                              className={`relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded transition-colors duration-200 ${
                                isOpen ? 'bg-gray-900 text-primary' : 'border border-gray-300 text-gray-700 group-hover:border-gray-900'
                              }`}
                            >
                              <span className="absolute h-0.5 w-3.5 bg-current" />
                              <span
                                className={`absolute h-3.5 w-0.5 bg-current transition-transform duration-200 ${
                                  isOpen ? 'scale-y-0' : 'scale-y-100'
                                }`}
                              />
                            </span>
                          </button>
                        </h3>

                        <div id={panelId} role="region" aria-labelledby={buttonId} hidden={!isOpen}>
                          <p className="max-w-prose pb-6 pr-10 text-gray-700">{faq.answer}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact CTA */}
        <section className="border-t border-gray-200 bg-white">
          <div className="site-container flex flex-col gap-6 py-12 md:py-16 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div className="max-w-2xl">
              <h2 className="text-2xl font-light tracking-tight text-gray-900 md:text-3xl">Still Have Questions?</h2>
              <p className="mt-3 text-gray-600">
                Our expert team is here to help. Get in touch for personalized answers
                and guidance on your prefab home project.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <AnimatedButton asLink href="/contact" variant="primary">
                Contact Our Experts
              </AnimatedButton>
              <a href="tel:+447495788669" className="btn btn-outline tabular">
                Call +44 7495788669
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default FAQPage;
