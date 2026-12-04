import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatedButton } from '../components/ui/animated-button';
import { insertContact } from '../lib/submission-insert';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import PageHero from '../components/PageHero';
import {
  formatUsdFromUah,
  SITE_EMAIL,
  SITE_EMAIL_MAILTO,
  SITE_PHONE_DISPLAY,
  SITE_PHONE_TEL,
} from '../lib/utils';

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
      });
      if (error) throw error;
      navigate('/thanks');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Не вдалося надіслати форму');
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
    { title: 'Перша розмова', text: 'Уточнюємо задачу, бюджет і терміни' },
    { title: 'Проєкт і пропозиція', text: 'Готуємо варіант комплектації та орієнтовний кошторис' },
    { title: 'Старт виробництва', text: 'Погоджуємо договір і запускаємо виготовлення комплекту' },
  ];

  return (
    <>
      <SEO
        title="Зв’язатися з Prefab Homes"
        description="Контакти Prefab Homes Україна: консультація, пропозиція щодо модульного або каркасного будинку, супровід проєкту. prefabhomes.com.ua"
        url="/contact"
        keywords={buildKeywords('контакт Prefab Homes, пропозиція модульний будинок, консультація будівництво Україна, запит кошторис', { includeServices: true })}
      />
      <div>
        <PageHero
          eyebrow="Зв’язок"
          title="Побудуємо ваш наступний дім разом"
          lead="Розкажіть про ділянку, бажану площу та строки — команда Prefab Homes ґрунтовно відповість і запропонує наступні кроки."
        />

        {/* Contact Form & Info Section */}
        <section className="bg-white">
          <div className="site-container section">
            <div className="grid grid-cols-1 gap-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-20">
              {/* Contact Form */}
              <div className="min-w-0" data-contact-form-card>
                <h2 className="title-section text-gray-900">Почати проєкт</h2>
                <p className="mt-4 max-w-prose text-gray-600">
                  Заповніть форму — ми відповімо протягом 24 годин і уточнимо деталі.
                </p>

                <form onSubmit={handleSubmit} className="mt-10 space-y-6">
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="name" className="field-label">
                        ПІБ *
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
                        placeholder="Ваше ім’я та прізвище"
                      />
                    </div>
                    <div>
                      <label htmlFor="email" className="field-label">
                        Електронна пошта *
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
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                      <label htmlFor="phone" className="field-label">
                        Телефон
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        autoComplete="tel"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="field"
                        placeholder={SITE_PHONE_DISPLAY}
                      />
                    </div>
                    <div>
                      <label htmlFor="budget" className="field-label">
                        Орієнтовний бюджет (USD)
                      </label>
                      <div className="relative">
                        <select
                          id="budget"
                          name="budget"
                          value={formData.budget}
                          onChange={handleInputChange}
                          className="field appearance-none pr-12"
                        >
                          <option value="">Оберіть діапазон</option>
                          <option value="100k-less">до {formatUsdFromUah(6_000_000)}</option>
                          <option value="100k-250k">{formatUsdFromUah(6_000_000)}–{formatUsdFromUah(15_000_000)}</option>
                          <option value="250-300k">{formatUsdFromUah(15_000_000)}–{formatUsdFromUah(18_000_000)}</option>
                          <option value="300-400k">{formatUsdFromUah(18_000_000)}–{formatUsdFromUah(24_000_000)}</option>
                          <option value="400-500k">{formatUsdFromUah(24_000_000)}–{formatUsdFromUah(30_000_000)}</option>
                          <option value="500k+">понад {formatUsdFromUah(30_000_000)}</option>
                        </select>
                        {chevron}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="projectType" className="field-label">
                      Цікава модель
                    </label>
                    <div className="relative">
                      <select
                        id="projectType"
                        name="projectType"
                        value={formData.projectType}
                        onChange={handleInputChange}
                        className="field appearance-none pr-12"
                      >
                        <option value="">Оберіть проєкт</option>
                        <option value="Custom Design">Індивідуальний проєкт</option>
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
                        <option value="Not sure">Ще не визначився</option>
                      </select>
                      {chevron}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="field-label">
                      Деталі проєкту
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleInputChange}
                      className="field resize-none"
                      placeholder="Розкажіть про ділянку, бажаний термін, особливі вимоги до планування або комплектації…"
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
                    {submitting ? 'Надсилаємо…' : 'Надіслати повідомлення'}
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
                      <h3 className="eyebrow mb-1.5">Телефон</h3>
                      <div>
                        <a
                          href={SITE_PHONE_TEL}
                          className="tabular text-lg font-semibold text-gray-900 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-gray-900"
                        >
                          {SITE_PHONE_DISPLAY}
                        </a>
                        <p className="mt-2 text-sm text-gray-600">Пн–Пт: 8:00–18:00</p>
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
                      <h3 className="eyebrow mb-1.5">Електронна пошта</h3>
                      <div>
                        <a
                          href={SITE_EMAIL_MAILTO}
                          className="break-words text-lg font-semibold text-gray-900 underline decoration-primary decoration-2 underline-offset-4 transition-colors hover:decoration-gray-900"
                        >
                          {SITE_EMAIL}
                        </a>
                        <p className="mt-2 text-sm text-gray-600">Відповідаємо протягом 24 годин</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Process Timeline */}
                <div className="mt-12">
                  <h3 className="title-card text-gray-900">Що далі?</h3>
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
