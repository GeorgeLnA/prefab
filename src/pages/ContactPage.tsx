import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatedButton } from '../components/ui/animated-button';
import { insertContact } from '../lib/submission-insert';
import { Honeypot } from '../components/Honeypot';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import PageHero from '../components/PageHero';

const ContactPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    projectType: '',
    message: '',
    budget: ''
  });

  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      const { error } = await insertContact({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || undefined,
        message: formData.message || undefined,
        projectType: formData.projectType || undefined,
        budget: formData.budget || undefined,
        honeypot,
      });
      if (error) throw error;
      navigate('/thanks');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const chevron = (
    <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2">
      <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
      </svg>
    </div>
  );

  const nextSteps = [
    { title: 'Initial Consultation', text: "We'll discuss your vision, requirements, and timeline" },
    { title: 'Design & Quote', text: 'Custom design proposal with detailed pricing' },
    { title: 'Project Start', text: 'Begin manufacturing and site preparation' },
  ];

  return (
    <>
      <SEO
        title="Contact Us"
        description="Contact Prefab Homes for Oxford, London and UK. Schedule a consultation, request a quote, discuss your prefab home project. Expert team ready to help."
        url="/contact"
        keywords={buildKeywords('contact prefab homes, prefab home quote UK, consultation Oxford London, request quote prefabricated house, Prefab Homes contact', { includeServices: true })}
      />
      <div>
        <PageHero
          eyebrow="Get in touch"
          title="Let's Build Your Dream Home"
          lead="Ready to start your prefab home journey? Our expert team is here to guide you through every step of the process."
        />

        {/* Contact Form & Info Section */}
        <section className="bg-white">
          <div className="site-container section">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-20">
              {/* Contact Form */}
              <div className="min-w-0" data-contact-form-card>
                <h2 className="title-section text-gray-900">Start Your Project</h2>
                <p className="mt-4 max-w-prose text-gray-600">
                  Fill out the form below and we&apos;ll get back to you within 24 hours to discuss your project.
                </p>

                <form onSubmit={handleSubmit} className="mt-10 space-y-6">
                  <Honeypot value={honeypot} onChange={setHoneypot} />
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className="field-label">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        required
                        autoComplete="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="field"
                        placeholder="Your full name"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="field-label">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        required
                        autoComplete="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="field"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className="field-label">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        autoComplete="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="field"
                        placeholder="+44 123 456 7890"
                      />
                    </div>
                    <div>
                      <label htmlFor="budget" className="field-label">
                        Budget Range
                      </label>
                      <div className="relative">
                        <select
                          id="budget"
                          name="budget"
                          value={formData.budget}
                          onChange={handleInputChange}
                          className="field appearance-none pr-12"
                        >
                          <option value="">Select budget range</option>
                          <option value="100k-less">£100,000 or less</option>
                          <option value="100k-250k">£100,000 - £250,000</option>
                          <option value="250-300k">£250,000 - £300,000</option>
                          <option value="300-400k">£300,000 - £400,000</option>
                          <option value="400-500k">£400,000 - £500,000</option>
                          <option value="500k+">£500,000+</option>
                        </select>
                        {chevron}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="projectType" className="field-label">
                      House that caught your eye
                    </label>
                    <div className="relative">
                      <select
                        id="projectType"
                        name="projectType"
                        value={formData.projectType}
                        onChange={handleInputChange}
                        className="field appearance-none pr-12"
                      >
                        <option value="">Select a house model</option>
                        <option value="Custom Design">Custom Design</option>
                        <optgroup label="Skandy">
                          {houseData.filter(h => h.name.startsWith('SKANDY')).map(h => (
                            <option key={h.slug} value={h.name}>{h.name}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Nordy">
                          {houseData.filter(h => h.name.startsWith('NORDY')).map(h => (
                            <option key={h.slug} value={h.name}>{h.name}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Modern">
                          {houseData.filter(h => h.name.startsWith('MODERN') && !h.name.startsWith('MODERN-B')).map(h => (
                            <option key={h.slug} value={h.name}>{h.name}</option>
                          ))}
                        </optgroup>
                        <optgroup label="Modular">
                          {houseData.filter(h => h.category === 'MODULAR').map(h => (
                            <option key={h.slug} value={h.name}>{h.name}</option>
                          ))}
                        </optgroup>
                        <option value="Not sure">Not sure</option>
                      </select>
                      {chevron}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="field-label">
                      Project Details
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleInputChange}
                      className="field resize-none"
                      placeholder="Tell us about your project, timeline, location, and any specific requirements..."
                    ></textarea>
                  </div>

                  {submitError && (
                    <p role="alert" className="text-sm font-medium text-red-600">
                      {submitError}
                    </p>
                  )}

                  <AnimatedButton
                    type="submit"
                    variant="yellowOnWhite"
                    size="lg"
                    className="w-full"
                    disabled={submitting}
                  >
                    {submitting ? 'Sending…' : 'Send Message'}
                  </AnimatedButton>
                </form>
              </div>

              {/* Contact Information */}
              <aside className="min-w-0 lg:pt-2">
                <div className="border-t border-gray-200">
                  {/* Phone */}
                  <div className="flex items-start gap-5 border-b border-gray-200 py-7">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-gray-900 text-primary">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <h3 className="eyebrow mb-1.5">Call Us</h3>
                      <div>
                        <a
                          href="tel:+447495788669"
                          className="tabular text-lg font-semibold text-gray-900 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-gray-900"
                        >
                          +44 7495788669
                        </a>
                        <p className="mt-2 text-sm text-gray-600">Monday - Friday: 8:00 AM - 6:00 PM</p>
                      </div>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="flex items-start gap-5 border-b border-gray-200 py-7">
                    <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-gray-900 text-primary">
                      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="min-w-0">
                      <h3 className="eyebrow mb-1.5">Email Us</h3>
                      <div>
                        <a
                          href="mailto:prefabhomes.uk@gmail.com"
                          className="break-words text-lg font-semibold text-gray-900 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-gray-900"
                        >
                          prefabhomes.uk@gmail.com
                        </a>
                        <p className="mt-2 text-sm text-gray-600">We respond within 24 hours</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Process Timeline */}
                <div className="mt-12">
                  <h3 className="title-card text-gray-900">What Happens Next?</h3>
                  <ol className="mt-5 border-b border-gray-200">
                    {nextSteps.map((step, index) => (
                      <li key={step.title} className="grid grid-cols-[2.75rem_1fr] gap-x-5 border-t border-gray-200 py-5">
                        <span className="tabular flex h-11 w-11 items-center justify-center rounded-lg bg-gray-900 text-sm font-semibold text-primary">
                          0{index + 1}
                        </span>
                        <div>
                          <h4 className="text-base font-semibold text-gray-900">{step.title}</h4>
                          <p className="mt-1 text-[0.9375rem] text-gray-600">{step.text}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default ContactPage;
