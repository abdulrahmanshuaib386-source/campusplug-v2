import React, { useState } from 'react';
import {
  Search,
  ArrowRight,
  ShoppingBag,
  PlusCircle,
  MapPin,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

const Hero = ({
  onSearch = () => {},
  onBrowse = () => {},
  onSell = () => {},
  user = null
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = event => {
    event.preventDefault();

    const query = searchTerm.trim();

    if (!query) return;

    onSearch(query);
  };

  return (
    <section className="cp-hero">

      <div className="cp-hero-background">
        <img
          src="/assets/images/campusplug-students-hero-2.png"
          alt="Students connecting and enjoying campus life"
          className="cp-hero-image"
        />

        <div className="cp-photo-shade" />
      </div>

      <div className="cp-hero-content">
        <div className="cp-hero-copy">

          <div className="cp-hero-badge">
            <Sparkles size={14} />
            <span>THE CAMPUS MARKETPLACE</span>
          </div>

          <h1>
            Your Campus.
            <br />
            Your Market.
            <br />
            <span>Everything Connected.</span>
          </h1>

          <p>
            Buy, sell and discover everything you need around
            your university. Connect with students, find great
            deals and make campus life easier.
          </p>

          <form
            className="cp-hero-search"
            onSubmit={handleSearch}
          >
            <Search size={21} />

            <input
              type="search"
              placeholder="What are you looking for today?"
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
              aria-label="Search marketplace"
            />

            <button type="submit">
              <Search size={17} />
              Search
            </button>
          </form>

          <div className="cp-hero-location">
            <MapPin size={15} />
            <span>Discover deals around your campus</span>
          </div>

          <div className="cp-hero-actions">

            <button
              type="button"
              className="cp-button cp-hero-primary"
              onClick={onBrowse}
            >
              <ShoppingBag size={18} />
              Explore Marketplace
              <ArrowRight size={17} />
            </button>

            <button
              type="button"
              className="cp-button cp-hero-secondary"
              onClick={onSell}
            >
              <PlusCircle size={18} />
              Start Selling
            </button>

          </div>

          <div className="cp-hero-trust">

            <div>
              <ShieldCheck size={16} />
              <span>Built for campus communities</span>
            </div>

            <div>
              <span className="cp-trust-dot" />
              <span>Discover. Connect. Trade.</span>
            </div>

          </div>

        </div>
      </div>

      <div className="cp-hero-bottom" />

    </section>
  );
};

export default Hero;