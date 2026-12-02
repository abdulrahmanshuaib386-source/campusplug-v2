import React from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  Users,
  Target,
  Rocket,
  ShieldCheck,
  Store,
  GraduationCap
} from 'lucide-react';

export default function About({ onBack }) {
  return (
    <div className="about-page">

      {/* Header */}
      <header className="about-header">
        <button
          className="about-back"
          onClick={onBack}
        >
          <ArrowLeft size={18} />
          Back to CampusPlug
        </button>

        <div className="about-brand">
          <ShoppingBag size={22} />
          <span>CampusPlug</span>
        </div>
      </header>

      {/* Hero */}
      <section className="about-hero">

        <span className="about-eyebrow">
          GET TO KNOW US
        </span>

        <h1>
          Your Campus.
          <br />
          Your Marketplace.
        </h1>

        <p>
          Bringing campus communities closer through
          smarter connections, opportunities and commerce.
        </p>

        <div className="about-hero-badge">
          <GraduationCap size={20} />
          Built for Campus Communities
        </div>

      </section>

      {/* Introduction */}
      <section className="about-section">

        <span className="about-label">
          WHO WE ARE
        </span>

        <h2>
          Welcome to CampusPlug.
        </h2>

        <p>
          CampusPlug is a student-focused digital marketplace
          designed to connect buyers and sellers within
          university and campus communities.
        </p>

        <p>
          Whether you're looking to buy something, sell a
          product, advertise a service or discover opportunities
          around your campus, CampusPlug makes it easier to
          connect with people who have what you need.
        </p>

        <p>
          We believe that campus life should create opportunities
          beyond the classroom. Every student has something
          valuable to offer, and CampusPlug provides a space
          where those opportunities can meet.
        </p>

      </section>      {/* Our Mission */}
      <section className="about-section about-highlight">

        <div className="about-feature-icon">
          <Target size={28} />
        </div>

        <span className="about-label">
          OUR MISSION
        </span>

        <h2>
          Making campus commerce easier.
        </h2>

        <p>
          Our mission is to simplify how students discover
          products, promote services and connect with buyers
          and sellers within their campus communities.
        </p>

      </section>

      {/* Our Vision */}
      <section className="about-section">

        <div className="about-feature-icon">
          <Rocket size={28} />
        </div>

        <span className="about-label">
          OUR VISION
        </span>

        <h2>
          A connected campus economy.
        </h2>

        <p>
          We envision a future where every campus community
          has access to a thriving digital marketplace that
          encourages entrepreneurship, accessibility and
          meaningful economic opportunities.
        </p>

      </section>

      {/* What We Offer */}
      <section className="about-section">

        <span className="about-label">
          WHAT WE DO
        </span>

        <h2>
          More than just a marketplace.
        </h2>

        <div className="about-cards">

          <div className="about-card">
            <div className="about-card-icon">
              <ShoppingBag size={24} />
            </div>

            <h3>Discover Products</h3>

            <p>
              Find products and items advertised by
              other members of your campus community.
            </p>
          </div>

          <div className="about-card">
            <div className="about-card-icon">
              <Store size={24} />
            </div>

            <h3>Sell & Advertise</h3>

            <p>
              Showcase your products and services
              to potential customers.
            </p>
          </div>

          <div className="about-card">
            <div className="about-card-icon">
              <Users size={24} />
            </div>

            <h3>Connect Directly</h3>

            <p>
              Contact buyers and sellers directly
              to discuss products and transactions.
            </p>
          </div>

          <div className="about-card">
            <div className="about-card-icon">
              <ShieldCheck size={24} />
            </div>

            <h3>Promote Safer Trading</h3>

            <p>
              Use reporting tools and safety guidelines
              to help identify suspicious activity.
            </p>
          </div>

        </div>

      </section>

      {/* Our Values */}
      <section className="about-section about-values">

        <span className="about-label">
          WHAT WE STAND FOR
        </span>

        <h2>
          The values behind CampusPlug.
        </h2>

        <div className="about-value-list">

          <div>
            <strong>Accessibility</strong>
            <p>
              Making campus commerce easier to access.
            </p>
          </div>

          <div>
            <strong>Opportunity</strong>
            <p>
              Encouraging student entrepreneurship
              and economic participation.
            </p>
          </div>

          <div>
            <strong>Community</strong>
            <p>
              Building stronger connections within
              campus communities.
            </p>
          </div>

          <div>
            <strong>Responsibility</strong>
            <p>
              Promoting honest listings and responsible
              interactions between users.
            </p>
          </div>

        </div>

      </section>      {/* Our Community */}
      <section className="about-section about-community">

        <span className="about-label">
          BUILT FOR PEOPLE
        </span>

        <h2>
          Every campus has a story. Every student has something to offer.
        </h2>

        <p>
          CampusPlug welcomes students, entrepreneurs,
          small businesses and other members of campus
          communities who want to buy, sell, advertise
          or discover useful products and services.
        </p>

      </section>

      {/* Important Information */}
      <section className="about-section about-highlight">

        <h2>
          How CampusPlug Works
        </h2>

        <p>
          CampusPlug connects buyers and sellers. Users
          communicate directly and independently agree
          on prices, payment methods and delivery arrangements.
        </p>

        <p>
          CampusPlug does not currently process payments,
          hold funds or collect commissions on transactions.
        </p>

      </section>

      {/* Closing */}
      <section className="about-closing">

        <ShoppingBag size={38} />

        <h2>
          Welcome to your campus marketplace.
        </h2>

        <p>
          Discover. Connect. Trade.
        </p>

        <span>
          CampusPlug — Your Campus. Your Marketplace.
        </span>

      </section>

      {/* Footer */}
      <footer className="about-footer">
        © {new Date().getFullYear()} CampusPlug.
        All rights reserved.
      </footer>

    </div>
  );
}