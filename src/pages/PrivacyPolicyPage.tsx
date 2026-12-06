import React from 'react';
import SEO from '../components/SEO';
import { buildKeywords } from '../data/seo-keywords';
import PageHero from '../components/PageHero';

const PrivacyPolicyPage: React.FC = () => {
  return (
    <>
      <SEO
        title="Privacy Policy - Prefab Homes"
        description="Privacy Policy for Prefab Homes UK. How we collect, use, and protect your information. Oxford, London, nationwide. Prefab homes prefabricated houses."
        url="/privacy-policy"
        noindex={true}
        keywords={buildKeywords('privacy policy Prefab Homes UK, prefab homes privacy Oxford London')}
      />
      <div className="bg-white">
        <PageHero
          eyebrow="Legal"
          title="Privacy Policy"
          lead="Your privacy is important to us. This policy explains how we collect, use, and protect your personal information."
        >
          <p className="text-sm text-white/60">Last updated: December 2026</p>
        </PageHero>

      {/* Content Section */}
      <section className="bg-white">
        <div className="site-container section">
          <div className="max-w-prose text-gray-700 [&_h2]:mb-3 [&_h2]:mt-12 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:leading-snug [&_h2]:tracking-tight [&_h2]:text-gray-900 first:[&_h2]:mt-0 [&_p]:mb-5 [&_ul]:mb-5 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:marker:text-gray-400 [&_strong]:font-semibold [&_strong]:text-gray-900">
            
            <h2>1. Information We Collect</h2>
            <p>
              We collect information you provide directly to us, such as when you create an account, 
              request a consultation, fill out a form, or communicate with us. This may include:
            </p>
            <ul>
              <li>Name, email address, and phone number</li>
              <li>Project details and preferences</li>
              <li>Budget and timeline information</li>
              <li>Communication preferences</li>
              <li>Any other information you choose to provide</li>
            </ul>

            <h2>2. How We Use Your Information</h2>
            <p>
              We use the information we collect to:
            </p>
            <ul>
              <li>Provide, maintain, and improve our services</li>
              <li>Process and fulfill your requests</li>
              <li>Send you technical notices and support messages</li>
              <li>Communicate with you about products, services, and events</li>
              <li>Monitor and analyze trends and usage</li>
              <li>Detect, investigate, and prevent fraudulent transactions</li>
            </ul>

            <h2>3. Information Sharing</h2>
            <p>
              We do not sell, trade, or otherwise transfer your personal information to third parties 
              without your consent, except as described in this policy. We may share your information:
            </p>
            <ul>
              <li>With trusted service providers who assist in our operations</li>
              <li>To comply with legal obligations</li>
              <li>To protect our rights and safety</li>
              <li>In connection with a business transfer or merger</li>
            </ul>

            <h2>4. Data Security</h2>
            <p>
              We implement appropriate security measures to protect your personal information against 
              unauthorized access, alteration, disclosure, or destruction. However, no method of 
              transmission over the internet is 100% secure.
            </p>

            <h2>5. Your Rights</h2>
            <p>
              You have the right to:
            </p>
            <ul>
              <li>Access and update your personal information</li>
              <li>Request deletion of your personal information</li>
              <li>Object to processing of your personal information</li>
              <li>Request restriction of processing</li>
              <li>Data portability</li>
              <li>Withdraw consent at any time</li>
            </ul>

            <h2>6. Cookies and Tracking</h2>
            <p>
              We use cookies and similar tracking technologies to enhance your experience on our website. 
              You can control cookie settings through your browser preferences.
            </p>

            <h2>7. Third-Party Links</h2>
            <p>
              Our website may contain links to third-party websites. We are not responsible for the 
              privacy practices of these external sites.
            </p>

            <h2>8. Children's Privacy</h2>
            <p>
              Our services are not intended for children under 16. We do not knowingly collect 
              personal information from children under 16.
            </p>

            <h2>9. Phone Calls and Our AI Assistant</h2>
            <p>
              Calls to our phone line are answered by an AI assistant, and you are told this at the
              start of the call. The assistant answers general questions and takes your details so
              that a member of our team can call you back. You can ask it for a call back from a
              person at any time.
            </p>
            <p>
              Calls are recorded and transcribed. We use the recording, the transcript and a written
              summary to deal with your enquiry, to keep a record of what was discussed, and to check
              and improve the service. We do this on the basis of our legitimate interest in answering
              and following up enquiries.
            </p>
            <ul>
              <li>
                Call audio and transcripts are processed for us by our telephone and voice AI
                providers, currently Twilio and ElevenLabs, and by the AI model providers they use.
              </li>
              <li>Recordings are kept for up to 90 days and then deleted.</li>
              <li>
                Transcripts, summaries and the details you give are kept for as long as we need them
                to deal with your enquiry or project.
              </li>
              <li>
                You can ask us for a copy of a call or to delete it by contacting us using the
                details below.
              </li>
            </ul>

            <h2>10. Changes to This Policy</h2>
            <p>
              We may update this privacy policy from time to time. We will notify you of any 
              significant changes by posting the new policy on our website.
            </p>

            <h2>11. Contact Us</h2>
            <p>
              If you have any questions about this privacy policy or our data practices, please contact us:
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

export default PrivacyPolicyPage;