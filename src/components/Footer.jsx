import React from 'react';
import {
  Store,
  ShoppingBag,
  Home,
  BookOpen,
  Smartphone,
  Shirt,
  MessageCircle,
  Mail,
  ArrowUpRight,
  Heart,
  Instagram,
  Facebook,
  Twitter,
  ShieldCheck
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

        {/* MAIN FOOTER */}

        <div className="cp-footer-grid">

          {/* BRAND */}

          <div className="cp-footer-brand">

            <button
              type="button"
              className="cp-logo cp-footer-logo"
              onClick={() => navigate('home')}
            >
              <span className="cp-logo-mark">
                <Store size={22} />
              </span>

              <span>
                CampusPlug<span>NG</span>
              </span>
            </button>

            <p>
              Your campus. Your market. Everything connected.
              Discover great deals, connect with fellow students
              and make campus life easier with CampusPlug.
            </p>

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

            <h4>Get in Touch</h4>

            <button onClick={onContact}>
              <MessageCircle size={15} />
              Contact Support
            </button>

            <a href="mailto:support@campusplug.ng">
              <Mail size={15} />
              Email Support
            </a>

            <div className="cp-footer-trust">
              <ShieldCheck size={17} />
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

            <span className="cp-footer-heart">
              <Heart size={13} fill="currentColor" />
            </span>

            <span>Built for students</span>
          </div>

        </div>

      </div>

    </footer>
  );
};

export default Footer;