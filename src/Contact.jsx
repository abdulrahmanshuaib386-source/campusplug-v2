import React from 'react';
import {
  ArrowLeft,
  Mail,
  MessageCircle,
  Headphones,
  ShieldCheck,
  ShoppingBag,
  AlertCircle,
  Clock
} from 'lucide-react';

const supportEmail = 'abdulrahmanshuaib386@gmail.com';
const supportPhone = '2349076996769';

export default function Contact({ onBack }) {
  const whatsappMessage = encodeURIComponent(
    'Hello CampusPlug Support, I need assistance with the platform.'
  );

  return (
    <div className="contact-page">

      <header className="contact-header">
        <button
          className="contact-back"
          onClick={onBack}
        >
          <ArrowLeft size={19} />
          Back to CampusPlug
        </button>

        <div className="contact-brand">
          Campus<span>Plug</span>
        </div>
      </header>

      <section className="contact-hero">
        <span className="contact-eyebrow">
          WE ARE HERE TO HELP
        </span>

        <h1>Let's talk.</h1>

        <p>
          Have a question, need assistance or want to report
          an issue? Reach out to the CampusPlug support team.
        </p>
      </section>

      <main className="contact-content">

        <div className="contact-intro">
          <h2>Get in touch with us</h2>

          <p>
            Choose your preferred communication channel.
            We're happy to hear from you.
          </p>
        </div>

        <div className="contact-methods">

          <div className="contact-method-card">
            <div className="contact-method-icon">
              <Mail size={25} />
            </div>

            <h3>Email Support</h3>

            <p>
              Send us an email for questions, feedback
              or detailed enquiries.
            </p>

            <strong>{supportEmail}</strong>

            <a href={`mailto:${supportEmail}`}>
              Send an Email
              <Mail size={16} />
            </a>
          </div>

          <div className="contact-method-card">
            <div className="contact-method-icon whatsapp-icon">
              <MessageCircle size={25} />
            </div>

            <h3>WhatsApp Support</h3>

            <p>
              Chat directly with our support team
              for assistance.
            </p>

            <strong>+234 907 699 6769</strong>

            <a
              href={`https://wa.me/${supportPhone}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Chat on WhatsApp
              <MessageCircle size={16} />
            </a>
          </div>

        </div>        <section className="contact-reasons">
          <h2>What can we help you with?</h2>

          <div className="contact-reason-grid">

            <div className="contact-reason">
              <ShoppingBag size={21} />
              <span>Buying and selling enquiries</span>
            </div>

            <div className="contact-reason">
              <AlertCircle size={21} />
              <span>Report suspicious activities</span>
            </div>

            <div className="contact-reason">
              <ShieldCheck size={21} />
              <span>Account and safety concerns</span>
            </div>

            <div className="contact-reason">
              <Headphones size={21} />
              <span>Technical support</span>
            </div>

          </div>
        </section>

        <section className="contact-note">
          <Clock size={24} />

          <div>
            <h3>We're glad to hear from you.</h3>

            <p>
              Send us a message through email or WhatsApp.
              Our team will respond as soon as possible.
            </p>
          </div>
        </section>

      </main>

      <footer className="contact-footer">
        © {new Date().getFullYear()} CampusPlug.
        All rights reserved.
      </footer>

    </div>
  );
}