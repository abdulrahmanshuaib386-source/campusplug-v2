import React, { useState } from 'react';
import {
  X,
  MapPin,
  MessageCircle,
  Flag,
  ShieldCheck,
  Heart,
  ChevronLeft,
  ChevronRight,
  Tag,
  CalendarDays
} from 'lucide-react';

const formatPrice = price =>
  `₦${Number(price || 0).toLocaleString('en-NG')}`;

const ProductDetails = ({
  listing = {},
  user = null,
  onClose = () => {},
  onContact = () => {},
  onReport = () => {},
  onSave = () => {},
  isSaved = false
}) => {
  const [imageError, setImageError] = useState(false);

  const image = listing.image_url || listing.image;

  const sellerId = listing.sellerId || listing.seller_id;

  const isOwnListing = user?.id && sellerId === user.id;

  const handleContact = () => {
    onContact(listing);
  };

  const handleReport = () => {
    onReport(listing);
  };

  const handleSave = () => {
    onSave(listing);
  };

  return (
    <div className="cp-product-overlay" onClick={onClose}>
      <section
        className="cp-product-details"
        onClick={event => event.stopPropagation()}
      >
        <button
          type="button"
          className="cp-product-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          <X size={21} />
        </button>

        <div className="cp-product-layout">

          {/* PRODUCT IMAGE */}

          <div className="cp-product-gallery">
            <div className="cp-product-main-image">
              {image && !imageError ? (
                <img
                  src={image}
                  alt={listing.title || 'Product image'}
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="cp-product-image-placeholder">
                  <Tag size={42} />
                  <span>Product image unavailable</span>
                </div>
              )}

              {listing.featured && (
                <span className="cp-product-featured">
                  Featured Listing
                </span>
              )}
            </div>

            <div className="cp-product-gallery-caption">
              <span>
                <ShieldCheck size={15} />
                CampusPlug Marketplace
              </span>

              <span>Product preview</span>
            </div>
          </div>

          {/* PRODUCT INFORMATION */}

          <div className="cp-product-information">

            <div className="cp-product-category">
              {listing.category || 'General'}
            </div>

            <h1>{listing.title || 'Untitled Listing'}</h1>

            <div className="cp-product-price">
              {formatPrice(listing.price)}
            </div>

            <div className="cp-product-condition">
              <span>Condition</span>
              <strong>
                {listing.condition || 'Not specified'}
              </strong>
            </div>

            <div className="cp-product-divider" />

            {/* SELLER INFORMATION */}

            <div className="cp-product-seller">
              <div className="cp-product-seller-avatar">
                {(listing.seller_name || listing.seller?.full_name || 'S')
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="cp-product-seller-info">
                <span>Listed by</span>

                <strong>
                  {listing.seller_name ||
                    listing.seller?.full_name ||
                    'CampusPlug Seller'}
                </strong>

                <small>
                  <ShieldCheck size={13} />
                  Marketplace seller
                </small>
              </div>
            </div>

            {/* LOCATION */}

            <div className="cp-product-location">
              <MapPin size={17} />
              <div>
                <span>Item location</span>
                <strong>
                  {listing.location || 'Location not provided'}
                </strong>
              </div>
            </div>

            {/* ACTIONS */}

            {!isOwnListing && (
              <div className="cp-product-actions">

                <button
                  type="button"
                  className="cp-product-contact"
                  onClick={handleContact}
                >
                  <MessageCircle size={18} />
                  Contact Seller
                </button>

                <button
                  type="button"
                  className={`cp-product-save ${isSaved ? 'saved' : ''}`}
                  onClick={handleSave}
                  aria-label="Save listing"
                >
                  <Heart
                    size={19}
                    fill={isSaved ? 'currentColor' : 'none'}
                  />
                  {isSaved ? 'Saved' : 'Save Item'}
                </button>

              </div>
            )}

            {isOwnListing && (
              <div className="cp-product-own-notice">
                This is your listing.
              </div>
            )}

            {/* DESCRIPTION */}

            <div className="cp-product-description">
              <h3>Product Description</h3>

              <p>
                {listing.description ||
                  'The seller has not added a description for this item.'}
              </p>
            </div>

            {/* REPORT */}

            {user && !isOwnListing && (
              <button
                type="button"
                className="cp-product-report"
                onClick={handleReport}
              >
                <Flag size={15} />
                Report this listing
              </button>
            )}

            <div className="cp-product-trust-note">
              <ShieldCheck size={18} />

              <p>
                Always inspect items carefully and meet sellers
                in safe, public locations when arranging transactions.
              </p>
            </div>

          </div>
        </div>

        <div className="cp-product-footer">
          <span>
            <CalendarDays size={14} />
            CampusPlug Student Marketplace
          </span>

          <button type="button" onClick={onClose}>
            Close Details
          </button>
        </div>

      </section>
    </div>
  );
};

export default ProductDetails;