import React, { useEffect, useRef, useState } from 'react';
import { focalFor } from '../data/focal';
import { useNavigate } from 'react-router-dom';
import { houseData, getHousesByCategory } from '../data/houses';
import { houseArea } from '../data/ranges';
import { insertDesignRequest } from '../lib/submission-insert';
import SEO from '../components/SEO';
import PageHero from '../components/PageHero';
import FilterChips from '../components/series/FilterChips';
import { buildKeywords } from '../data/seo-keywords';
import { cn, formatUsdAmount, usdToUah } from '../lib/utils';

const DesignFormPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    // House Base Selection
    selectedBase: '',

    // Design & Size
    size: 'Medium',
    rooms: 3,
    bathrooms: 2,
    floors: 1,

    // Materials & Features
    woodType: 'Pine',
    roofType: 'Traditional',
    insulation: 'Standard',
    heating: 'Electric',
    smartHome: false,
    solarPanels: false,

    // Budget & Timeline
    budget: '',
    timeline: '3-6 months',
    financing: 'Cash',

    // Location & Site
    location: '',
    siteType: 'Flat',
    utilities: 'Available',

    // Additional Details
    additionalComments: '',
    specialRequirements: '',

    // Contact Information
    name: '',
    email: '',
    phone: '',
    address: '',
    preferredContact: 'Email'
  });

  // Same series as Designs page: only Nordy, Skandy, Modern, Modular (no placeholders)
  const designSeriesMap: Record<string, string> = {
    'ALL': 'ALL',
    'Nordy': 'NORDY',
    'Skandy': 'MOBILE',
    'Modern': 'MODERN',
    'Modular': 'MODULAR',
  };
  const designSeriesOptions = ['ALL', 'Nordy', 'Skandy', 'Modern', 'Modular'];
  const designSeriesLabels: Record<string, string> = {
    ALL: 'Усі серії',
    Nordy: 'Nordy',
    Skandy: 'Skandy',
    Modern: 'Modern',
    Modular: 'Modular',
  };
  const sizeLabelUk: Record<string, string> = {
    Small: 'Компактний',
    Medium: 'Середній',
    Large: 'Просторий',
    'Extra Large': 'Максимальний',
  };
  const timelineUk: Record<string, string> = {
    ASAP: 'Якомога швидше',
    '1-3 months': '1–3 місяці',
    '3-6 months': '3–6 місяців',
    '6-12 months': '6–12 місяців',
    '12+ months': 'Понад 12 місяців',
  };
  const financingUk: Record<string, string> = {
    Cash: 'Власні кошти',
    Mortgage: 'Іпотека / кредит',
    Financing: 'Розтермінування',
    Mixed: 'Змішана схема',
  };
  const woodUk: Record<string, string> = {
    Pine: 'Сосна',
    Oak: 'Дуб',
    Cedar: 'Кедр',
  };
  const [selectedSeries, setSelectedSeries] = useState<string>('ALL');

  const basesForSelection =
    selectedSeries === 'ALL'
      ? houseData.filter(
          (h) =>
            h.category === 'NORDY' ||
            h.category === 'MOBILE' ||
            h.category === 'MODERN' ||
            h.category === 'MODULAR'
        )
      : getHousesByCategory(designSeriesMap[selectedSeries] ?? 'ALL');

  const handleInputChange = (field: string, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  // Steps differ a lot in height, so bring the top of the form back into view on each change.
  const formRef = useRef<HTMLElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const section = formRef.current;
    if (!section) return;
    // Leave the band's top edge tucked behind the floating header.
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY - 56 });
  }, [step]);

  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nextStepLabels: Record<number, string> = {
    1: 'Далі: параметри дому →',
    2: 'Далі: бюджет і строки →',
    3: 'Далі: додатково →',
    4: 'Далі: контакти →',
  };
  const showNavBar = step <= 5;
  const canProceedStep1 = step === 1 ? !!formData.selectedBase : true;
  const canSubmitStep5 = step === 5 && !!formData.name && !!formData.email && !!formData.phone;

  const handleSubmit = async () => {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const { error } = await insertDesignRequest({
        name: formData.name,
        email: formData.email,
        phone: formData.phone || undefined,
        message: [formData.additionalComments, formData.specialRequirements].filter(Boolean).join('\n\n') || undefined,
        budget: formData.budget ? String(usdToUah(Number(formData.budget))) : undefined,
        payload: formData as unknown as Record<string, unknown>,
      });
      if (error) throw error;
      navigate('/thanks');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Не вдалося надіслати');
    } finally {
      setSubmitting(false);
    }
  };

  const STEP_COUNT = 5;

  const summary: Array<[string, React.ReactNode]> = [
    ['Базова модель', formData.selectedBase || '—'],
    ['Категорія площі', sizeLabelUk[formData.size] ?? formData.size],
    ['Поверхів', formData.floors],
    ['Спальні', formData.rooms],
    ['Ванні', formData.bathrooms],
    ['Деревина (за замовч.)', woodUk[formData.woodType] ?? formData.woodType],
    ['Бюджет', formData.budget ? formatUsdAmount(Number(formData.budget)) : 'Не вказано'],
    ['Строки', timelineUk[formData.timeline] ?? formData.timeline],
    ['Локація', formData.location || 'Не вказано'],
    ['Розумний дім', formData.smartHome ? 'Так' : 'Ні'],
    ['Сонячні панелі', formData.solarPanels ? 'Так' : 'Ні'],
    ['Оплата', financingUk[formData.financing] ?? formData.financing],
  ];

  const stepHeading = (title: string, text: string) => (
    <div className="mb-8">
      <p className="eyebrow tabular mb-3">
        Крок {step} / {STEP_COUNT}
      </p>
      <h2 className="title-section text-gray-900">{title}</h2>
      <p className="lead mt-3 text-gray-600">{text}</p>
    </div>
  );

  return (
    <>
      <SEO
        title="Спроєктуйте модульний дім — конструктор Prefab Homes"
        description="Онлайн-підбір базового проєкту модульного будинку в Україні: площа, планування, бюджет у доларах США. Prefab Homes — швидкий запит пропозиції."
        url="/design-form"
        keywords={buildKeywords('конструктор модульного будинку, індивідуальний каркасний дім, пропозиція ціна USD, проєкт будинку Україна', { includeServices: true })}
      />
      <div className="bg-white">
        <PageHero title="Спроєктуйте свій дім" lead="Крок за кроком — від базової моделі до запиту пропозиції" />

        <section ref={formRef} className="min-h-[60vh] bg-white pb-44 pt-12 md:pt-20">
          <div className="site-container">
            <div>
              {/* Step 1: House Base Selection */}
              {step === 1 && (
                <div>
                  {stepHeading('Оберіть базову модель', 'Стартовий проєкт, який далі налаштуємо під вас')}

                  <FilterChips
                    label="Фільтр за серією"
                    options={designSeriesOptions.map((series) => ({ value: series, label: designSeriesLabels[series] }))}
                    value={selectedSeries}
                    onChange={setSelectedSeries}
                    className="mb-8"
                  />

                  <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-8 sm:gap-y-12 lg:grid-cols-3">
                    {basesForSelection.map((house) => {
                      const selected = formData.selectedBase === house.name;
                      return (
                        <button
                          key={house.name}
                          type="button"
                          onClick={() => handleInputChange('selectedBase', house.name)}
                          aria-pressed={selected}
                          className="group block w-full text-left"
                        >
                          <div
                            className={cn(
                              'relative aspect-[3/2] overflow-hidden rounded-xl bg-gray-100',
                              selected && 'ring-2 ring-gray-900 ring-offset-2',
                            )}
                          >
                            <img src={house.imageUrl} style={{ objectPosition: focalFor(house.imageUrl) }} alt={house.name} className="h-full w-full object-cover" loading="lazy" />
                            {selected && (
                              <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded bg-gray-900 text-primary">
                                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                </svg>
                              </span>
                            )}
                          </div>
                          <div
                            className={cn(
                              'mt-4 border-b pb-3 transition-colors',
                              selected ? 'border-gray-900' : 'border-gray-200 group-hover:border-gray-400',
                            )}
                          >
                            <span className="block text-lg font-light tracking-tight text-gray-900">{house.name}</span>
                          </div>
                          <p className="tabular mt-3 text-sm text-gray-600">
                            {houseArea(house)} · {house.type}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Step 2: Design & Size */}
              {step === 2 && (
                <div>
                  {stepHeading('Планування та площа', 'Уточніть бажаний формат дому')}

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label htmlFor="design-size" className="field-label">Категорія площі</label>
                      <select
                        id="design-size"
                        value={formData.size}
                        onChange={(e) => handleInputChange('size', e.target.value)}
                        className="field"
                      >
                        <option value="Small">Компактний (50–80 м²)</option>
                        <option value="Medium">Середній (80–120 м²)</option>
                        <option value="Large">Просторий (120–180 м²)</option>
                        <option value="Extra Large">Максимальний (180+ м²)</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="design-floors" className="field-label">Кількість поверхів</label>
                      <select
                        id="design-floors"
                        value={formData.floors}
                        onChange={(e) => handleInputChange('floors', Number(e.target.value))}
                        className="field"
                      >
                        <option value={1}>1 поверх</option>
                        <option value={1.5}>1,5 поверхи</option>
                        <option value={2}>2 поверхи</option>
                        <option value={3}>3 поверхи</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="design-rooms" className="field-label">Спальні</label>
                      <input
                        id="design-rooms"
                        type="number"
                        min={1}
                        max={8}
                        value={formData.rooms}
                        onChange={(e) => handleInputChange('rooms', Number(e.target.value))}
                        className="field"
                      />
                    </div>

                    <div>
                      <label htmlFor="design-bathrooms" className="field-label">Ванні кімнати</label>
                      <input
                        id="design-bathrooms"
                        type="number"
                        min={1}
                        max={5}
                        value={formData.bathrooms}
                        onChange={(e) => handleInputChange('bathrooms', Number(e.target.value))}
                        className="field"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3: Budget & Timeline */}
              {step === 3 && (
                <div>
                  {stepHeading('Бюджет і строки', 'Вкажіть орієнтири — уточнимо під час дзвінка')}

                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label htmlFor="design-budget" className="field-label">Орієнтовний бюджет (USD)</label>
                      <input
                        id="design-budget"
                        type="number"
                        placeholder="наприклад 285000"
                        value={formData.budget}
                        onChange={(e) => handleInputChange('budget', e.target.value)}
                        className="field"
                      />
                    </div>

                    <div>
                      <label htmlFor="design-timeline" className="field-label">Бажані строки</label>
                      <select
                        id="design-timeline"
                        value={formData.timeline}
                        onChange={(e) => handleInputChange('timeline', e.target.value)}
                        className="field"
                      >
                        <option value="ASAP">Якомога швидше</option>
                        <option value="1-3 months">1–3 місяці</option>
                        <option value="3-6 months">3–6 місяців</option>
                        <option value="6-12 months">6–12 місяців</option>
                        <option value="12+ months">Понад 12 місяців</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="design-financing" className="field-label">Оплата / фінансування</label>
                      <select
                        id="design-financing"
                        value={formData.financing}
                        onChange={(e) => handleInputChange('financing', e.target.value)}
                        className="field"
                      >
                        <option value="Cash">Оплата з власних коштів</option>
                        <option value="Mortgage">Іпотека / кредит</option>
                        <option value="Financing">Розтермінування від компанії</option>
                        <option value="Mixed">Змішана схема</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="design-location" className="field-label">Локація проєкту</label>
                      <input
                        id="design-location"
                        type="text"
                        placeholder="Місто, область"
                        value={formData.location}
                        onChange={(e) => handleInputChange('location', e.target.value)}
                        className="field"
                      />
                    </div>

                    <div>
                      <label htmlFor="design-site-type" className="field-label">Рельєф ділянки</label>
                      <select
                        id="design-site-type"
                        value={formData.siteType}
                        onChange={(e) => handleInputChange('siteType', e.target.value)}
                        className="field"
                      >
                        <option value="Flat">Рівна ділянка</option>
                        <option value="Sloped">Похила</option>
                        <option value="Uneven">Нерівний рельєф</option>
                        <option value="Waterfront">Біля водойми</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="design-utilities" className="field-label">Комунікації на ділянці</label>
                      <select
                        id="design-utilities"
                        value={formData.utilities}
                        onChange={(e) => handleInputChange('utilities', e.target.value)}
                        className="field"
                      >
                        <option value="Available">Усі підведені</option>
                        <option value="Partial">Частково</option>
                        <option value="None">Відсутні</option>
                        <option value="Unknown">Потрібна оцінка</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 4: Additional Details */}
              {step === 4 && (
                <div>
                  {stepHeading('Додаткові побажання', 'Опціонально — допоможе точніше підготувати пропозицію')}

                  <div className="max-w-3xl space-y-6">
                    <div>
                      <label htmlFor="design-special" className="field-label">Особливі вимоги</label>
                      <textarea
                        id="design-special"
                        rows={4}
                        placeholder="Бар’єрність, додаткові приміщення, нестандартні інженерні рішення…"
                        value={formData.specialRequirements}
                        onChange={(e) => handleInputChange('specialRequirements', e.target.value)}
                        className="field"
                      />
                    </div>

                    <div>
                      <label htmlFor="design-comments" className="field-label">Коментарі</label>
                      <textarea
                        id="design-comments"
                        rows={4}
                        placeholder="Стиль, бажані матеріали, референси тощо"
                        value={formData.additionalComments}
                        onChange={(e) => handleInputChange('additionalComments', e.target.value)}
                        className="field"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Step 5: Contact Information & Summary */}
              {step === 5 && (
                <div>
                  {stepHeading('Контакти', 'Як з вами зв’язатися')}

                  <div className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label htmlFor="design-name" className="field-label">ПІБ *</label>
                      <input
                        id="design-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={formData.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                        className="field"
                      />
                    </div>

                    <div>
                      <label htmlFor="design-email" className="field-label">Електронна пошта *</label>
                      <input
                        id="design-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={formData.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        className="field"
                      />
                    </div>

                    <div>
                      <label htmlFor="design-phone" className="field-label">Телефон *</label>
                      <input
                        id="design-phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="field"
                      />
                    </div>

                    <div>
                      <label htmlFor="design-preferred-contact" className="field-label">Зручний канал зв’язку</label>
                      <select
                        id="design-preferred-contact"
                        value={formData.preferredContact}
                        onChange={(e) => handleInputChange('preferredContact', e.target.value)}
                        className="field"
                      >
                        <option value="Email">Електронна пошта</option>
                        <option value="Phone">Телефон</option>
                        <option value="Both">Обидва</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label htmlFor="design-address" className="field-label">Адреса (за потреби)</label>
                      <input
                        id="design-address"
                        type="text"
                        placeholder="Поштова адреса для листування"
                        autoComplete="street-address"
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        className="field"
                      />
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="border-t border-gray-900 pt-5">
                    <h3 className="title-card mb-2 text-gray-900">Підсумок заявки</h3>
                    <dl className="grid grid-cols-1 gap-x-12 md:grid-cols-2">
                      {summary.map(([label, value]) => (
                        <div key={label} className="flex items-baseline justify-between gap-6 border-b border-gray-200 py-3">
                          <dt className="shrink-0 text-gray-600">{label}</dt>
                          <dd className="tabular min-w-0 break-words text-right font-medium text-gray-900">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  {submitError && (
                    <p className="mt-6 text-sm text-red-600" role="alert">
                      {submitError}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Fixed bottom bar: progress and step buttons */}
        {showNavBar && (
          <div className="fixed bottom-0 left-0 right-0 z-40 pb-4 sm:pb-5">
            <div className="site-container">
              <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-xl sm:flex-row sm:items-center sm:gap-6 sm:p-4">
                <div className="order-2 flex items-center gap-3 sm:order-1">
                  {step > 1 && (
                    <button type="button" onClick={prevStep} className="btn btn-outline px-4 sm:px-6">
                      ← Назад
                    </button>
                  )}
                  {step < 5 ? (
                    <button
                      type="button"
                      onClick={nextStep}
                      disabled={step === 1 && !canProceedStep1}
                      className="btn btn-primary flex-1 px-4 disabled:pointer-events-none sm:flex-none sm:px-6"
                    >
                      <span className="sm:hidden">Далі →</span>
                      <span className="hidden sm:inline">{nextStepLabels[step]}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSubmit}
                      disabled={submitting || !canSubmitStep5}
                      className="btn btn-primary flex-1 px-4 disabled:pointer-events-none sm:flex-none sm:px-6"
                    >
                      {submitting ? 'Надсилаємо…' : 'Надіслати запит'}
                    </button>
                  )}
                </div>
                <div className="order-1 min-w-0 flex-1 sm:order-2">
                  <div className="flex items-center justify-between gap-2 text-sm text-gray-600 sm:justify-end">
                    <span className="sm:hidden">
                      Крок {step} з {STEP_COUNT}
                    </span>
                    <span className="tabular">{Math.round((step / 5) * 100)}% виконано</span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-200"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round((step / 5) * 100)}
                    aria-label="Прогрес заповнення форми"
                  >
                    <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${(step / 5) * 100}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default DesignFormPage;
