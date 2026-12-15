import React from 'react';
import {
  ArrowRight,
  Store,
  Package,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';

const SellBanner = ({
  onSell = () => {},
  user = null
}) => {
  return (
    <section className="cp-sell-section">
      <div className="cp-container">

        <div className="cp-sell-banner">

          {/* LEFT CONTENT */}

          <div className="cp-sell-content">

            <span className="cp-sell-eyebrow">
              <Store size={14} />
              YOUR CAMPUS BUSINESS STARTS HERE
            </span>

            <h2>
              Turn What You Have
              <br />
              Into <span>Something Valuable.</span>
            </h2>

            <p>
              Got books, gadgets, fashion items or useful services?
              Reach students around your campus and turn your
              unused items into opportunities.
            </p>

            <button
              type="button"
              className="cp-sell-cta"
              onClick={onSell}
            >
              Start Selling Today
              <ArrowRight size={18} />
            </button>

            <div className="cp-sell-benefits">

              <div>
                <ShieldCheck size={16} />
                <span>Student marketplace</span>
              </div>

              <div>
                <Package size={16} />
                <span>Easy listing process</span>
              </div>

              <div>
                <TrendingUp size={16} />
                <span>Reach more buyers</span>
              </div>

            </div>

          </div>

          {/* RIGHT VISUAL */}

          <div className="cp-sell-visual">

            <div className="cp-sell-visual-glow" />

            <div className="cp-sell-floating-card cp-sell-card-one">
              <div className="cp-sell-card-icon">
                <Package size={22} />
              </div>

              <div>
                <strong>List your products</strong>
                <span>Show students what you offer</span>
              </div>
            </div>

            <div className="cp-sell-illustration">
              <Store size={85} strokeWidth={1.2} />
            </div>

            <div className="cp-sell-floating-card cp-sell-card-two">
              <div className="cp-sell-card-icon">
                <TrendingUp size={21} />
              </div>

              <div>
                <strong>Grow your reach</strong>
                <span>Connect with campus buyers</span>
              </div>
            </div>

          </div>

        </div>

      </div>
    </section>
  );
};

export default SellBanner;