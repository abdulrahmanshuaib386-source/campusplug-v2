import React from 'react';
import {
  ShoppingBag,
  Home,
  BookOpen,
  Smartphone,
  Shirt,
  MessageCircle,
  Mail,
  Heart,
  Instagram,
  Facebook,
  Twitter,
  ShieldCheck,
  ArrowUpRight,
  Store,
  MapPin
} from 'lucide-react';

const Footer = ({
  onNavigate = () => {},
  onOpenAuth = () => {},
  onContact = () => {},
  onSell = () => {}
}) => {
  const currentYear = new Date().getFullYear();

  const navigate = page => {
    onNavigate(page);

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  return (
    <footer className="cp-footer">
      <div className="cp-container">

        {/* FOOTER MAIN */}

        <div className="cp-footer-grid">

          {/* BRAND */}

          <div className="cp-footer-brand">

            <button
              type="button"
              className="cp-footer-logo-button"
              onClick={() => navigate('home')}
            >
              <img
                src="/assets/logo/campusplug-logo.svg"
                alt="CampusPlug"
                className="cp-footer-logo-image"
              />
            </button>

            <p>
              Your campus. Your market. Everything connected.
              Discover great deals, connect with fellow students
              and make campus life easier with CampusPlug.
            </p>

            <div className="cp-footer-location">
              <MapPin size={15} />
              <span>Connecting campus communities.</span>
            </div>

            <div className="cp-footer-socials">

              <a
                href="https://instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={17} />
              </a>

              <a
                href="https://facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <Facebook size={17} />
              </a>

              <a
                href="https://x.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
              >
                <Twitter size={17} />
              </a>

            </div>

          </div>

          {/* MARKETPLACE */}

          <div className="cp-footer-column">

            <h4>Marketplace</h4>

            <button onClick={() => navigate('marketplace')}>
              <ShoppingBag size={15} />
              Browse Products
            </button>

            <button onClick={() => navigate('categories')}>
              <BookOpen size={15} />
              Books & Learning
            </button>

            <button onClick={() => navigate('marketplace')}>
              <Smartphone size={15} />
              Electronics
            </button>

            <button onClick={() => navigate('marketplace')}>
              <Shirt size={15} />
              Fashion & Lifestyle
            </button>

          </div>

          {/* STUDENTS */}

          <div className="cp-footer-column">

            <h4>For Students</h4>

            <button onClick={() => navigate('home')}>
              <Home size={15} />
              Homepage
            </button>

            <button onClick={onSell}>
              <Store size={15} />
              Start Selling
            </button>

            <button onClick={onOpenAuth}>
              <ShieldCheck size={15} />
              Create Account
            </button>

            <button onClick={() => navigate('seller-dashboard')}>
              <ShoppingBag size={15} />
              My Dashboard
            </button>

          </div>

          {/* SUPPORT */}

          <div className="cp-footer-column">

            <h4>Help & Support</h4>

            <button onClick={onContact}>
              <MessageCircle size={15} />
              Contact Support
            </button>

            <a href="mailto:support@campusplug.ng">
              <Mail size={15} />
              Email Support
            </a>

            <div className="cp-footer-trust">
              <ShieldCheck size={18} />

              <span>
                Built for student connections and campus commerce.
              </span>
            </div>

          </div>

        </div>

        {/* FOOTER BOTTOM */}

        <div className="cp-footer-bottom">

          <p>
            © {currentYear} CampusPlug NG.
            All rights reserved.
          </p>

          <div className="cp-footer-bottom-links">
            <span>Made for campus life</span>

            <Heart
              size={13}
              className="cp-footer-heart"
              fill="currentColor"
            />

            <span>Built for students</span>
          </div>

          <button
            type="button"
            className="cp-footer-back-top"
            onClick={() => window.scrollTo({
              top: 0,
              behavior: 'smooth'
            })}
          >
            Back to top
            <ArrowUpRight size={15} />
          </button>

        </div>

      </div>
    </footer>
  );
};

export default Footer;