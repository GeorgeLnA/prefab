import React from 'react';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import PageHero from '../components/PageHero';

const TermsOfServicePage: React.FC = () => {
  return (
    <>
      <SEO
        title="Terms of Service - Prefab Homes"
        description="Terms of Service for Prefab Homes UK. Legal terms for prefab home services. Oxford, London, nationwide. Prefabricated houses modular homes."
        url="/terms-of-service"
        noindex={true}
        keywords={buildKeywords('terms of service Prefab Homes UK, prefab homes terms Oxford London')}
      />
      <div className="bg-white">
        <PageHero
          eyebrow="Legal"
          title="Terms of Service"
          lead="These terms govern your use of our services and establish the legal framework for our business relationship."
        >
          <p className="text-sm text-white/60">Last updated: January 2025</p>
        </PageHero>

      {/* Content Section */}
      <section className="bg-white">
        <div className="site-container section">
          <div className="max-w-prose text-gray-700 [&_h2]:mb-3 [&_h2]:mt-12 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:leading-snug [&_h2]:tracking-tight [&_h2]:text-gray-900 first:[&_h2]:mt-0 [&_p]:mb-5 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-gray-400 [&_strong]:font-semibold [&_strong]:text-gray-900">
            
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing and using our website and services, you accept and agree to be bound by 
              these Terms of Service. If you do not agree to these terms, please do not use our services.
            </p>

            <h2>2. Description of Services</h2>
            <p>
              Prefab Homes provides design, manufacturing, and construction services for prefabricated 
              homes. Our services include:
            </p>
            <ul>
              <li>Custom home design and consultation</li>
              <li>Factory manufacturing of prefab home components</li>
              <li>On-site assembly and installation</li>
              <li>Project management and coordination</li>
              <li>After-sales support and warranty services</li>
            </ul>

            <h2>3. Ordering and Contracts</h2>
            <p>
              All orders are subject to acceptance by Prefab Homes. A separate construction contract 
              will be executed for each project, which will include:
            </p>
            <ul>
              <li>Detailed project specifications</li>
              <li>Timeline and delivery schedule</li>
              <li>Payment terms and schedule</li>
              <li>Warranty provisions</li>
              <li>Change order procedures</li>
            </ul>

            <h2>4. Pricing and Payment</h2>
            <p>
              Prices are subject to change without notice. Payment terms will be specified in your 
              construction contract. Typical payment schedule includes:
            </p>
            <ul>
              <li>10% deposit upon contract signing</li>
              <li>40% at manufacturing commencement</li>
              <li>40% upon delivery to site</li>
              <li>10% upon project completion</li>
            </ul>

            <h2>5. Delivery and Installation</h2>
            <p>
              Delivery dates are estimates and may be subject to change due to weather, site conditions, 
              or other factors beyond our control. Customer is responsible for:
            </p>
            <ul>
              <li>Site preparation and access</li>
              <li>Utility connections</li>
              <li>Required permits and approvals</li>
              <li>Site safety and security</li>
            </ul>

            <h2>6. Warranties</h2>
            <p>
              We provide the following warranties:
            </p>
            <ul>
              <li>10-year structural warranty</li>
              <li>2-year mechanical systems warranty</li>
              <li>1-year finishes and fixtures warranty</li>
              <li>Manufacturer warranties on appliances and equipment</li>
            </ul>

            <h2>7. Limitation of Liability</h2>
            <p>
              Our liability is limited to the contract price of your project. We are not liable for 
              indirect, consequential, or punitive damages. Some jurisdictions do not allow limitation 
              of liability, so these limitations may not apply to you.
            </p>

            <h2>8. Force Majeure</h2>
            <p>
              We are not liable for delays or failures due to circumstances beyond our reasonable control, 
              including but not limited to natural disasters, government actions, labor disputes, or 
              material shortages.
            </p>

            <h2>9. Intellectual Property</h2>
            <p>
              All designs, plans, and proprietary information remain the intellectual property of 
              Prefab Homes. Customers receive a license to use designs for their specific project only.
            </p>

            <h2>10. Dispute Resolution</h2>
            <p>
              Any disputes will be resolved through binding arbitration in accordance with UK law. 
              The prevailing party may be entitled to attorney fees and costs.
            </p>

            <h2>11. Termination</h2>
            <p>
              Either party may terminate the agreement under certain conditions as specified in the 
              construction contract. Termination procedures and penalties will be detailed in your 
              specific contract.
            </p>

            <h2>12. Governing Law</h2>
            <p>
              These terms are governed by the laws of England and Wales. Any legal proceedings will 
              be conducted in the appropriate courts of England and Wales.
            </p>

            <h2>13. Changes to Terms</h2>
            <p>
              We reserve the right to modify these terms at any time. Changes will be posted on our 
              website and will be effective immediately upon posting.
            </p>

            <h2>14. Contact Information</h2>
            <p>
              For questions about these terms, please contact us:
            </p>
            <div className="mt-6 space-y-2 rounded-xl border border-gray-200 p-6">
              <div><strong>Email:</strong> prefabhomes.uk@gmail.com</div>
              <div><strong>Phone:</strong> +44 7495788669</div>
              <div><strong>Address:</strong> Prefab Homes Ltd, 5 Williams Road, Upper Heyford, Bicester, Oxfordshire OX25 5AX</div>
            </div>
          </div>
        </div>
      </section>
      </div>
    </>
  );
};

export default TermsOfServicePage;