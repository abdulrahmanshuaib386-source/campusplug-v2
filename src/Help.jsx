import React, { useState } from 'react';
import {
  ArrowLeft,
  HelpCircle,
  ShoppingBag,
  Store,
  CreditCard,
  User,
  Bell,
  ShieldCheck,
  MessageCircle,
  ChevronDown,
  Mail,
  Search
} from 'lucide-react';

const supportEmail = 'abdulrahmanshuaib386@gmail.com';
const supportPhone = '2349076996769';

const faqCategories = [
  {
    title: 'Getting Started',
    icon: <User size={20} />,
    questions: [
      {
        question: 'What is CampusPlug?',
        answer: 'CampusPlug is a student-focused marketplace that connects buyers and sellers within campus communities. Users can discover products, advertise services and communicate directly.'
      },
      {
        question: 'How do I create an account?',
        answer: 'Open CampusPlug, select the account or signup option, provide the requested information and complete the registration process.'
      },
      {
        question: 'Who can use CampusPlug?',
        answer: 'CampusPlug is designed for university and campus communities. Students, entrepreneurs, sellers and other members of these communities can use the platform.'
      },
      {
        question: 'Is CampusPlug free?',
        answer: 'CampusPlug currently allows users to connect and advertise through the marketplace without a platform transaction commission. Any future charges or changes will be communicated clearly.'
      }
    ]
  },

  {
    title: 'Buying on CampusPlug',
    icon: <ShoppingBag size={20} />,
    questions: [
      {
        question: 'How do I find products?',
        answer: 'Browse the marketplace, explore categories or use the search feature to find products and services.'
      },
      {
        question: 'How do I contact a seller?',
        answer: 'Open the listing you are interested in and use the available WhatsApp contact option to communicate directly with the seller.'
      },
      {
        question: 'Can I negotiate prices?',
        answer: 'You can discuss prices directly with sellers. Any agreement is made independently between the buyer and seller.'
      },
      {
        question: 'Does CampusPlug deliver products?',
        answer: 'CampusPlug currently connects buyers and sellers. Delivery arrangements are agreed directly between the parties.'
      }
    ]
  },

  {
    title: 'Selling on CampusPlug',
    icon: <Store size={20} />,
    questions: [
      {
        question: 'How do I sell on CampusPlug?',
        answer: 'Create an account, sign in and use the create listing option to advertise your product or service.'
      },
      {
        question: 'Can I edit my listing?',
        answer: 'Yes. You can access your listings and use the available edit option to update information.'
      },
      {
        question: 'Can I delete a listing?',
        answer: 'Yes. You can remove your own listings through the listing management options available in your account.'
      },
      {
        question: 'What should I include in a listing?',
        answer: 'Provide a clear title, accurate description, reasonable price, relevant category, location and genuine product images.'
      }
    ]
  },  {
    title: 'Payments & Transactions',
    icon: <CreditCard size={20} />,
    questions: [
      {
        question: 'Does CampusPlug process payments?',
        answer: 'No. CampusPlug currently connects buyers and sellers but does not process payments, hold funds or provide escrow services.'
      },
      {
        question: 'How do buyers pay sellers?',
        answer: 'Buyers and sellers agree on their preferred payment method and complete transactions independently.'
      },
      {
        question: 'Does CampusPlug collect commissions?',
        answer: 'CampusPlug does not currently collect commissions from transactions between buyers and sellers.'
      },
      {
        question: 'Can CampusPlug refund my money?',
        answer: 'CampusPlug does not receive or hold transaction payments, so it cannot directly issue refunds. Buyers should discuss payment disputes with the seller or their payment provider.'
      }
    ]
  },

  {
    title: 'Account & Profile',
    icon: <User size={20} />,
    questions: [
      {
        question: 'Can I update my profile?',
        answer: 'Yes. Sign in and open your profile to update the information available for editing.'
      },
      {
        question: 'I forgot my password. What should I do?',
        answer: 'Use the available account recovery option if provided. If you still cannot access your account, contact CampusPlug support.'
      },
      {
        question: 'Can I use CampusPlug on my phone?',
        answer: 'Yes. CampusPlug is accessible through a mobile web browser.'
      }
    ]
  },

  {
    title: 'Notifications',
    icon: <Bell size={20} />,
    questions: [
      {
        question: 'What are CampusPlug notifications?',
        answer: 'Notifications keep you informed about relevant account and marketplace activities, including updates related to your listings.'
      },
      {
        question: 'How do I read my notifications?',
        answer: 'Sign in and select the notification bell to view your notifications.'
      },
      {
        question: 'Can I mark notifications as read?',
        answer: 'Yes. You can mark individual notifications or all notifications as read using the available controls.'
      }
    ]
  },

  {
    title: 'Safety & Security',
    icon: <ShieldCheck size={20} />,
    questions: [
      {
        question: 'How can I stay safe when buying?',
        answer: 'Verify sellers, ask questions, inspect products before payment where possible and avoid sending money to unverified accounts.'
      },
      {
        question: 'What should I do if I notice a suspicious listing?',
        answer: 'Use the report option on the listing. Provide accurate information so the CampusPlug team can review it.'
      },
      {
        question: 'Does CampusPlug guarantee every seller?',
        answer: 'No. CampusPlug provides a platform for connecting users but cannot guarantee the identity, conduct or reliability of every user.'
      },
      {
        question: 'How can I protect my personal information?',
        answer: 'Share only the information necessary to complete a transaction. Never disclose passwords, verification codes or sensitive financial information.'
      }
    ]
  }
];

export default function Help({ onBack }) {
  const [activeCategory, setActiveCategory] = useState('Getting Started');
  const [openQuestion, setOpenQuestion] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCategories = faqCategories
    .map(category => ({
      ...category,
      questions: category.questions.filter(item =>
        `${item.question} ${item.answer}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      )
    }))
    .filter(category => category.questions.length > 0);

  const displayedCategories = searchTerm
    ? filteredCategories
    : faqCategories.filter(category =>
        category.title === activeCategory
      );  return (
    <div className="help-page">

      <header className="help-header">
        <button className="help-back-button" onClick={onBack}>
          <ArrowLeft size={19} />
          Back to CampusPlug
        </button>

        <div className="help-brand">Campus<span>Plug</span></div>
      </header>

      <section className="help-hero">
        <span className="help-eyebrow">CAMPUSPLUG SUPPORT</span>

        <h1>How can we help you?</h1>

        <p>
          Find answers to common questions and learn how to
          make the most of CampusPlug.
        </p>

        <div className="help-search">
          <Search size={19} />

          <input
            type="text"
            placeholder="Search for answers..."
            value={searchTerm}
            onChange={e => {
              setSearchTerm(e.target.value);
              setOpenQuestion(null);
            }}
          />
        </div>
      </section>

      <main className="help-content">

        {!searchTerm && (
          <div className="help-categories">
            {faqCategories.map(category => (
              <button
                key={category.title}
                className={
                  activeCategory === category.title
                    ? 'help-category active'
                    : 'help-category'
                }
                onClick={() => {
                  setActiveCategory(category.title);
                  setOpenQuestion(null);
                }}
              >
                {category.icon}
                <span>{category.title}</span>
              </button>
            ))}
          </div>
        )}

        <section className="help-faq-section">

          <div className="help-section-heading">
            <span className="help-heading-icon">
              <HelpCircle size={22} />
            </span>

            <div>
              <h2>
                {searchTerm
                  ? 'Search Results'
                  : activeCategory}
              </h2>

              <p>
                Find answers to your questions.
              </p>
            </div>
          </div>

          {displayedCategories.length > 0 ? (
            displayedCategories.map(category => (
              <div key={category.title}>

                {searchTerm && (
                  <h3 className="help-result-category">
                    {category.title}
                  </h3>
                )}

                {category.questions.map((item, index) => {
                  const questionId =
                    `${category.title}-${index}`;

                  const isOpen = openQuestion === questionId;

                  return (
                    <div
                      className={
                        isOpen
                          ? 'help-question open'
                          : 'help-question'
                      }
                      key={questionId}
                    >
                      <button
                        className="help-question-button"
                        onClick={() =>
                          setOpenQuestion(
                            isOpen ? null : questionId
                          )
                        }
                      >
                        <span>{item.question}</span>

                        <ChevronDown
                          size={19}
                          className={
                            isOpen ? 'rotated' : ''
                          }
                        />
                      </button>

                      {isOpen && (
                        <div className="help-answer">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}

              </div>
            ))
          ) : (
            <div className="help-empty">
              <Search size={30} />

              <h3>No answers found</h3>

              <p>
                Try another search term or contact our support team.
              </p>
            </div>
          )}

        </section>

        <section className="help-contact-card">
          <MessageCircle size={30} />

          <h2>Still need help?</h2>

          <p>
            Our support team is available to assist you.
            Reach out through either of these channels.
          </p>

          <div className="help-contact-actions">

            <a href={`mailto:${supportEmail}`}>
              <Mail size={17} />
              Email Support
            </a>

            <a
              href={`https://wa.me/${supportPhone}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={17} />
              WhatsApp Support
            </a>

          </div>
        </section>

      </main>

      <footer className="help-footer">
        © {new Date().getFullYear()} CampusPlug.
        All rights reserved.
      </footer>

    </div>
  );
}