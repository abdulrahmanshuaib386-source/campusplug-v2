import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ShoppingBag,
  BookOpen,
  Smartphone,
  Shirt,
  Utensils,
  Home,
  Wrench,
  Grid2X2,
  X,
  PackageSearch,
  ArrowRight,
  Sparkles,
  ChevronDown
} from 'lucide-react';

import ListingCard from './ListingCard';

const categories = [
  { name: 'All Items', icon: Grid2X2 },
  { name: 'Books', icon: BookOpen },
  { name: 'Electronics', icon: Smartphone },
  { name: 'Fashion', icon: Shirt },
  { name: 'Food', icon: Utensils },
  { name: 'Accommodation', icon: Home },
  { name: 'Services', icon: Wrench },
  { name: 'Other', icon: ShoppingBag }
];

const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'name', label: 'Name: A to Z' }
];

const Marketplace = ({
  listings = [],
  loading = false,
  currentUser = null,
  savedListings = [],
  initialSearch = '',
  onViewListing = () => {},
  onContactSeller = () => {},
  onSaveListing = () => {},
  onSell = () => {}
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState('All Items');
  const [sortBy, setSortBy] = useState('newest');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setSearchTerm(initialSearch);
  }, [initialSearch]);

  const isSaved = listing =>
    savedListings.some(saved => {
      const savedId =
        typeof saved === 'object' ? saved.id : saved;

      return savedId === listing.id;
    });

  const filteredListings = useMemo(() => {
    let results = [...listings];

    const query = searchTerm.trim().toLowerCase();

    if (query) {
      results = results.filter(listing => {
        const searchableText = [
          listing.title,
          listing.description,
          listing.category,
          listing.location,
          listing.seller_name,
          listing.condition
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return searchableText.includes(query);
      });
    }

    if (activeCategory !== 'All Items') {
      results = results.filter(listing => {
        const category = String(
          listing.category || ''
        ).toLowerCase();

        if (activeCategory === 'Electronics') {
          return ['electronics', 'gadgets'].includes(category);
        }

        return category === activeCategory.toLowerCase();
      });
    }

    results.sort((a, b) => {
      const priceA = Number(a.price || 0);
      const priceB = Number(b.price || 0);

      const dateA = new Date(a.created_at || 0).getTime();
      const dateB = new Date(b.created_at || 0).getTime();

      switch (sortBy) {
        case 'oldest':
          return dateA - dateB;

        case 'price-low':
          return priceA - priceB;

        case 'price-high':
          return priceB - priceA;

        case 'name':
          return String(a.title || '').localeCompare(
            String(b.title || '')
          );

        default:
          return dateB - dateA;
      }
    });

    return results;
  }, [listings, searchTerm, activeCategory, sortBy]);

  const clearFilters = () => {
    setSearchTerm('');
    setActiveCategory('All Items');
    setSortBy('newest');
  };

  const hasFilters =
    searchTerm.trim() !== '' ||
    activeCategory !== 'All Items' ||
    sortBy !== 'newest';

  return (
    <section className="cp-marketplace-section" id="marketplace">
      <div className="cp-container">

        {/* Marketplace heading */}
        <div className="cp-marketplace-header">
          <div className="cp-marketplace-heading-copy">

            <span className="cp-section-eyebrow">
              <Sparkles size={13} />
              CAMPUSPLUG MARKETPLACE
            </span>

            <h2>Discover what's around you.</h2>

            <p>
              Find great deals, discover useful products and
              connect with students and sellers around your campus.
            </p>

          </div>

          <button
            type="button"
            className="cp-button cp-marketplace-sell-button"
            onClick={onSell}
          >
            <ShoppingBag size={17} />
            Sell an Item
            <ArrowRight size={16} />
          </button>
        </div>

        {/* Search and sorting */}
        <div className="cp-marketplace-toolbar">

          <div className="cp-marketplace-search">
            <Search size={19} />

            <input
              type="search"
              placeholder="Search products, categories or locations..."
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
              aria-label="Search marketplace listings"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
              >
                <X size={17} />
              </button>
            )}
          </div>

          <div className="cp-marketplace-controls">

            <button
              type="button"
              className={`cp-filter-button ${
                showFilters ? 'active' : ''
              }`}
              onClick={() => setShowFilters(previous => !previous)}
            >
              <SlidersHorizontal size={16} />
              Filters
              <ChevronDown size={14} />
            </button>

            <div className="cp-sort-control">
              <ArrowUpDown size={16} />

              <select
                value={sortBy}
                onChange={event => setSortBy(event.target.value)}
                aria-label="Sort listings"
              >
                {sortOptions.map(option => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* Categories */}
        <div
          className={`cp-marketplace-filters ${
            showFilters ? 'visible' : ''
          }`}
        >

          <div className="cp-category-heading">
            <div>
              <span className="cp-section-eyebrow">
                EXPLORE
              </span>

              <strong>Browse Categories</strong>
            </div>

            <span>{categories.length - 1} categories</span>
          </div>

          <div className="cp-marketplace-categories">

            {categories.map(category => {
              const Icon = category.icon;

              return (
                <button
                  type="button"
                  key={category.name}
                  className={`cp-marketplace-category ${
                    activeCategory === category.name ? 'active' : ''
                  }`}
                  onClick={() => {
                    setActiveCategory(category.name);
                    setShowFilters(false);
                  }}
                >
                  <span className="cp-category-icon">
                    <Icon size={19} />
                  </span>

                  <span>{category.name}</span>
                </button>
              );
            })}

          </div>
        </div>

        {/* Results heading */}
        <div className="cp-marketplace-results-header">

          <div>
            <span className="cp-section-eyebrow">
              WHAT'S AVAILABLE
            </span>

            <h3>
              {activeCategory === 'All Items'
                ? 'Featured Marketplace'
                : activeCategory}
            </h3>

            <span className="cp-marketplace-result-count">
              {loading
                ? 'Finding listings...'
                : `${filteredListings.length} ${
                    filteredListings.length === 1 ? 'item' : 'items'
                  } found`}
            </span>
          </div>

          {hasFilters && (
            <button
              type="button"
              className="cp-clear-filters"
              onClick={clearFilters}
            >
              <X size={14} />
              Clear filters
            </button>
          )}

        </div>

        {/* Listing results */}
        {loading ? (

          <div className="cp-marketplace-loading">
            <div className="cp-loading-spinner" />
            <h3>Loading marketplace...</h3>
            <p>Finding products and great deals for you.</p>
          </div>

        ) : filteredListings.length > 0 ? (

          <div className="cp-listings-grid">

            {filteredListings.map(listing => (
              <ListingCard
                key={listing.id}
                listing={listing}
                currentUser={currentUser}
                isSaved={isSaved(listing)}
                onView={onViewListing}
                onContact={onContactSeller}
                onSave={onSaveListing}
              />
            ))}

          </div>

        ) : (

          <div className="cp-marketplace-empty">

            <div className="cp-empty-icon">
              <PackageSearch size={38} />
            </div>

            <h3>No listings found</h3>

            <p>
              {searchTerm
                ? `We couldn't find anything matching "${searchTerm}". Try another search.`
                : 'There are currently no listings in this category.'}
            </p>

            <button
              type="button"
              className="cp-button cp-button-primary"
              onClick={clearFilters}
            >
              Explore All Listings
              <ArrowRight size={16} />
            </button>

          </div>

        )}

        {/* Seller invitation */}
        {!loading && (
          <div className="cp-marketplace-bottom">

            <div>
              <span className="cp-section-eyebrow">
                JOIN THE COMMUNITY
              </span>

              <strong>Have something to sell?</strong>

              <p>
                Turn unused items into opportunities.
                Start selling to students today.
              </p>
            </div>

            <button
              type="button"
              onClick={onSell}
            >
              Start Selling
              <ArrowRight size={17} />
            </button>

          </div>
        )}

      </div>
    </section>
  );
};

export default Marketplace;