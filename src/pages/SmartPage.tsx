import React from 'react';
import { houseData } from '../data/houses';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import SeriesPage from '../components/series/SeriesPage';

const SmartPage: React.FC = () => {
  const smartHouses = houseData.filter(house => house.category === 'SMART');

  return (
    <>
      <SEO
        title="Smart Homes - Intelligent Prefab Living"
        description="Smart prefab homes UK: home automation, energy efficient. Oxford, London, Oxfordshire. Intelligent prefabricated houses. Future of living."
        url="/smart"
        keywords={buildKeywords('smart prefab homes UK, intelligent prefabricated houses Oxford London, home automation prefab, energy efficient smart homes')}
      />
      <SeriesPage
        hero={{
          eyebrow: 'Smart Homes',
          title: 'Intelligent Living',
          lead: 'Advanced home automation and energy efficiency. Experience the future of living with AI-powered systems.',
          image: '/S-18-1.jpg',
          video: '/series/smart-showcase.mp4',
          videoPoster: '/series/smart-showcase-poster.jpg',
          imageAlt: 'Smart prefab home exterior',
          primary: { label: 'Schedule Consultation', href: '/contact' },
        }}
        models={{
          title: 'Intelligent Designs',
          lead: 'Each model features integrated smart technology and energy-efficient systems.',
          houses: smartHouses,
        }}
        features={{
          title: 'Smart Home Advantages',
          lead: 'Our Smart homes integrate cutting-edge technology with sustainable design for unparalleled comfort, efficiency, and convenience.',
          items: [
            {
              icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
              title: 'Smart Lighting',
              text: 'Automated lighting with mood controls and energy optimization',
            },
            {
              icon: 'M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z',
              title: 'Climate Control',
              text: 'AI-powered HVAC systems for optimal comfort and efficiency',
            },
            {
              icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
              title: 'Security System',
              text: 'Advanced security with smart locks and surveillance integration',
            },
          ],
        }}
        cta={{
          title: 'Ready for the Future of Living?',
          text: 'Experience the convenience and efficiency of smart home technology with our intelligent prefab designs.',
          primary: { label: 'Schedule Demo', href: '/contact' },
          secondary: { label: 'View All Models', href: '/gallery' },
        }}
      />
    </>
  );
};

export default SmartPage;
