import React from 'react';
import {
  X,
  ArrowLeft,
  ShieldCheck,
  FileText,
  Lock,
  Mail,
  MessageCircle
} from 'lucide-react';

const supportEmail = 'abdulrahmanshuaib386@gmail.com';
const supportPhone = '2349076996769';

const legalContent = {

  terms: {
    title: 'Terms & Conditions',
    subtitle: 'The rules that guide your use of CampusPlug.',

    sections: [
      {
        heading: '1. About CampusPlug',
        text: `CampusPlug is a student-focused marketplace designed to connect buyers and sellers within university and campus communities.

Users can create accounts, advertise products and services, discover listings, contact sellers and report suspicious activity.

CampusPlug provides a platform for connections. It does not own, sell, inspect or directly supply products listed by users.`
      },
      {
        heading: '2. Acceptance of Terms',
        text: `By accessing or using CampusPlug, you agree to these Terms and Conditions.

If you do not agree with these terms, you should discontinue your use of the platform.`
      },
      {
        heading: '3. User Accounts',
        text: `You agree to provide accurate information when creating an account and to keep your account information reasonably up to date.

You are responsible for maintaining the security of your login credentials and for activities carried out through your account.

You must not impersonate another person, create accounts for fraudulent purposes or use another person's account without permission.`
      },
      {
        heading: '4. Seller Responsibilities',
        text: `Sellers must provide honest descriptions, genuine product images, accurate prices and valid contact information.

You must have the right to advertise and sell the products or services you list.

Sellers should promptly update or remove listings that are no longer available.

CampusPlug does not permit listings involving stolen goods, counterfeit products, illegal items or prohibited services.`
      },
      {
        heading: '5. Buyer Responsibilities',
        text: `Buyers should carefully review listings, confirm product condition, verify prices and communicate with sellers before making decisions.

You are responsible for exercising reasonable caution when arranging purchases, meetings and transactions.

Do not share passwords, verification codes or other sensitive account information with other users.`
      },
      {
        heading: '6. Payments and Transactions',
        text: `CampusPlug currently operates as a connection-based marketplace.

Buyers and sellers communicate, negotiate and complete their transactions independently.

CampusPlug does not process payments, hold funds, provide escrow services or collect commissions on transactions.

CampusPlug is not a party to agreements made between buyers and sellers. Users are responsible for verifying transaction details and deciding whether to proceed.`
      },
      {
        heading: '7. Prohibited Activities',
        text: `You must not use CampusPlug to:

• Advertise illegal, stolen or counterfeit goods.
• Commit fraud, scams or impersonation.
• Harass, threaten or abuse other users.
• Publish misleading or deceptive listings.
• Share malicious links or attempt phishing.
• Manipulate listings or misuse platform features.
• Attempt unauthorised access to CampusPlug or its users' accounts.

We reserve the right to take appropriate action against accounts involved in prohibited activities.`
      },
      {
        heading: '8. Reporting and Moderation',
        text: `Users can report suspicious listings or activities through available reporting features.

CampusPlug may review reports, investigate suspicious activity, remove listings or restrict accounts where necessary.

We aim to maintain a safer marketplace, but we cannot guarantee that every listing or user will be verified or that every report will result in action.`
      },
      {
        heading: '9. User Content and Intellectual Property',
        text: `You retain ownership of the content you upload to CampusPlug.

By uploading content, you grant CampusPlug permission to display, store and use that content as reasonably necessary to operate, maintain and promote the marketplace.

CampusPlug's name, branding, design and original platform materials may not be copied or used without permission.`
      },
      {
        heading: '10. Account Suspension',
        text: `CampusPlug may suspend, restrict or terminate accounts that violate these Terms, engage in fraudulent activity or pose a risk to other users or the platform.

Users may also stop using CampusPlug at any time.`
      },
      {
        heading: '11. Limitation of Liability',
        text: `CampusPlug provides a platform for connecting users. We do not guarantee the quality, safety, legality, availability or accuracy of products and services advertised by users.

To the extent permitted by applicable law, CampusPlug is not responsible for losses, disputes, damages or injuries arising from independent transactions or interactions between users.

Nothing in these Terms excludes liability that cannot legally be excluded under applicable law.`
      },
      {
        heading: '12. Third-Party Services',
        text: `CampusPlug may rely on third-party services to support its operations, including hosting, database and communication services.

Your use of third-party services may also be subject to their own terms and privacy policies.`
      },
      {
        heading: '13. Changes to These Terms',
        text: `We may update these Terms when necessary. Updated versions will be published on CampusPlug.

Continued use of the platform after changes are published means you accept the updated Terms.`
      },
      {
        heading: '14. Governing Law',
        text: `These Terms shall be interpreted in accordance with the applicable laws of the Federal Republic of Nigeria.`
      },
      {
        heading: '15. Contact Us',
        text: `For questions, complaints or enquiries about these Terms, contact CampusPlug.

Email: ${supportEmail}
WhatsApp: 09076996769`
      }
    ]
  },  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How CampusPlug collects, uses and protects your information.',

    sections: [
      {
        heading: '1. Introduction',
        text: `CampusPlug respects your privacy and is committed to handling your personal information responsibly.

This Privacy Policy explains how information is collected, used, stored and shared when you use CampusPlug.

We aim to handle personal data in accordance with applicable Nigerian data protection laws, including the Nigeria Data Protection Act 2023.`
      },
      {
        heading: '2. Information We Collect',
        text: `Depending on how you use CampusPlug, we may collect:

• Account information, such as your name and email address.
• Profile information, such as your institution and WhatsApp contact.
• Listing information, including product descriptions, prices, images and locations.
• Reports and messages submitted through platform features.
• Technical information necessary for platform security and operation.

We only seek information reasonably necessary to provide and maintain the service.`
      },
      {
        heading: '3. How We Use Your Information',
        text: `Information may be used to:

• Create and manage user accounts.
• Display marketplace listings and profiles.
• Help buyers and sellers connect.
• Provide notifications and account-related services.
• Review reports and investigate suspicious activity.
• Maintain platform security and prevent misuse.
• Improve the functionality and reliability of CampusPlug.
• Comply with applicable legal obligations.`
      },
      {
        heading: '4. Information Visible to Other Users',
        text: `Some information you submit may be visible to other CampusPlug users.

This may include your display name, product listings, images, prices, location details and contact information included in your listings.

If you choose to contact a seller through WhatsApp, your interaction takes place through WhatsApp and is subject to its own privacy practices.

Do not publish sensitive personal information in public listings.`
      },
      {
        heading: '5. Sharing of Information',
        text: `CampusPlug does not sell your personal information.

Information may be shared when reasonably necessary with:

• Service providers that help operate CampusPlug, such as hosting and database providers.
• Authorised platform administrators handling reports, support or security matters.
• Relevant authorities where disclosure is required by law.

We do not intend to share more information than is reasonably necessary for the relevant purpose.`
      },
      {
        heading: '6. Data Security',
        text: `We take reasonable steps to protect information against unauthorised access, loss, misuse or disclosure.

However, no online platform or electronic storage system can be guaranteed to be completely secure. Users should protect their passwords and avoid sharing verification codes.`
      },
      {
        heading: '7. Data Retention',
        text: `We retain personal information for as long as reasonably necessary to provide the service, maintain security, resolve reports and disputes, and meet applicable legal obligations.

Where information is no longer needed, we will take reasonable steps to delete or anonymise it, subject to applicable legal requirements.`
      },
      {
        heading: '8. Your Privacy Rights',
        text: `Subject to applicable law, you may have the right to:

• Request access to your personal information.
• Request correction of inaccurate information.
• Request deletion of personal information.
• Object to or request restriction of certain processing.
• Withdraw consent where processing is based on consent.
• Lodge a complaint with the relevant data protection authority.

You can contact us using the support details below to make a privacy-related request.`
      },
      {
        heading: '9. Cookies and Similar Technologies',
        text: `CampusPlug and its service providers may use essential storage technologies where necessary for authentication, security and basic platform functionality.

Any optional tracking or analytics technologies, if introduced, should be disclosed appropriately.`
      },
      {
        heading: '10. Third-Party Services',
        text: `CampusPlug may use third-party services to host the platform, store information or support communication.

When you follow external links or use services such as WhatsApp, their own privacy policies and terms apply.

CampusPlug is not responsible for the independent privacy practices of external services.`
      },
      {
        heading: '11. Children's Privacy',
        text: `CampusPlug is designed for university and campus communities and is not intentionally directed at children under 18.

If we become aware that personal information has been collected from a child in circumstances where consent is legally required, we will take appropriate steps.`
      },
      {
        heading: '12. Changes to This Policy',
        text: `We may update this Privacy Policy from time to time.

The latest version will be published on CampusPlug with its effective date.`
      },
      {
        heading: '13. Contact and Privacy Requests',
        text: `For questions, complaints or requests concerning your personal information, contact us through the official support channels below.

Email: ${supportEmail}
WhatsApp: 09076996769`
      }
    ]
  },

  safety: {
    title: 'Safety Guidelines',
    subtitle: 'Smart habits for safer buying and selling on campus.',

    sections: [
      {
        heading: '1. Before You Buy',
        text: `• Read the listing carefully.
• Ask the seller questions about the product.
• Request additional pictures where necessary.
• Confirm the price, condition and availability.
• Be cautious of offers that seem too good to be true.
• Never share your password or verification codes.`
      },
      {
        heading: '2. Before You Pay',
        text: `CampusPlug does not process payments or provide escrow services.

Always verify the seller and transaction details before transferring money.

Avoid sending advance payments to unfamiliar sellers without reasonable verification.

Never allow anyone to pressure you into making an immediate payment.`
      },
      {
        heading: '3. Meeting Sellers',
        text: `• Choose a public and familiar meeting location.
• Meet during reasonable daytime hours where possible.
• Inspect the product before completing payment.
• Consider bringing a trusted friend.
• Do not enter unfamiliar private locations unnecessarily.`
      },
      {
        heading: '4. Seller Safety',
        text: `• Use accurate product descriptions and genuine images.
• Confirm payment directly through your own bank or payment account.
• Do not release goods based only on screenshots or payment alerts shown by another person.
• Avoid suspicious links and requests for verification codes.
• Report users who attempt to scam or threaten you.`
      },
      {
        heading: '5. Protect Your Personal Information',
        text: `Do not share passwords, PINs, OTPs, bank login details or other sensitive information with buyers or sellers.

Be careful about sharing your home address or private personal details.

Use your judgement when deciding what information to disclose.`
      },
      {
        heading: '6. Suspicious Listings and Scams',
        text: `Watch out for fake payment alerts, unrealistic discounts, impersonation, suspicious links and sellers who refuse reasonable product verification.

If something feels suspicious, stop the transaction and report the listing through CampusPlug.`
      },
      {
        heading: '7. Reporting Problems',
        text: `If you encounter suspicious activity, harassment, fraud or prohibited listings, report the issue through the available reporting feature.

For further assistance, contact CampusPlug support using the details below.`
      },
      {
        heading: '8. Important Reminder',
        text: `CampusPlug helps buyers and sellers connect, but transactions happen independently between users.

Following these guidelines can reduce risks, but CampusPlug cannot guarantee the safety or outcome of every transaction.`
      },
      {
        heading: '9. Contact Support',
        text: `Email: ${supportEmail}
WhatsApp: 09076996769`
      }
    ]
  }
};export default function Legal({ page, onClose, onNavigate }) {
  const content = legalContent[page];

  if (!content) return null;

  return (
    <div className="legal-page-overlay">
      <div className="legal-page">

        <header className="legal-header">
          <button
            onClick={onClose}
            className="legal-back"
          >
            <ArrowLeft size={18} />
            Back to CampusPlug
          </button>

          <button
            onClick={onClose}
            className="legal-close"
            aria-label="Close legal page"
          >
            <X size={22} />
          </button>
        </header>

        <main className="legal-content">

          <div className="legal-icon">
            {page === 'terms' && <FileText size={28} />}
            {page === 'privacy' && <Lock size={28} />}
            {page === 'safety' && <ShieldCheck size={28} />}
          </div>

          <span className="legal-eyebrow">
            CAMPUSPLUG INFORMATION
          </span>

          <h1>{content.title}</h1>

          <p className="legal-subtitle">
            {content.subtitle}
          </p>

          <p className="legal-date">
            Effective Date: 2 December 2026
          </p>

          {content.sections.map((section, index) => (
            <section
              className="legal-section"
              key={index}
            >
              <h2>{section.heading}</h2>

              <p>{section.text}</p>
            </section>
          ))}

          <div className="legal-contact">
            <h2>Contact CampusPlug</h2>

            <p>
              Have questions, complaints or need assistance?
              Reach our support team through either channel.
            </p>

            <a href={`mailto:${supportEmail}`}>
              <Mail size={18} />
              {supportEmail}
            </a>

            <a
              href={`https://wa.me/${supportPhone}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={18} />
              09076996769 — WhatsApp
            </a>
          </div>

          <div className="legal-navigation">
            <button
              onClick={() => onNavigate('terms')}
            >
              Terms & Conditions
            </button>

            <button
              onClick={() => onNavigate('privacy')}
            >
              Privacy Policy
            </button>

            <button
              onClick={() => onNavigate('safety')}
            >
              Safety Guidelines
            </button>
          </div>

          <div className="legal-bottom">
            © {new Date().getFullYear()} CampusPlug.
            All rights reserved.
          </div>

        </main>
      </div>
    </div>
  );
}