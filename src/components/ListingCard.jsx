import React, { useState } from 'react';
import {
  Heart,
  MapPin,
  MessageCircle,
  Eye,
  Clock3,
  Star,
  ShoppingBag
} from 'lucide-react';

const ListingCard = ({
  listing = {},
  onView = () => {},
  onContact = () => {},
  onSave = () => {},
  isSaved = false,
  currentUser = null
}) => {
  const [imageError, setImageError] = useState(false);

  const {
    id,
    title = 'Untitled listing',
    price = 0,
    image_url,
    image,
    location = 'Campus location',
    category = 'General',
    condition = 'Used',
    seller_name,
    seller,
    seller_id,
    whatsapp,
    description = '',
    created_at,
    featured = false,
    status
  } = listing;

  const productImage = image_url || image;

  const formattedPrice = Number(price || 0).toLocaleString(
    'en-NG',
    {
      maximumFractionDigits: 2
    }
  );

  const sellerName =
    seller_name ||
    seller?.full_name ||
    'Campus Seller';

  const timeAgo = date => {
    if (!date) return '';

    const difference = Date.now() - new Date(date).getTime();

    if (!Number.isFinite(difference) || difference < 0) {
      return '';
    }

    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours}h ago`;

    const days = Math.floor(hours / 24);

    if (days < 7) return `${days}d ago`;

    return new Date(date).toLocaleDateString();
  };

  const handleSave = event => {
    event.stopPropagation();
    onSave(listing);
  };

  const handleView = () => {
    onView(listing);
  };

  const handleContact = event => {
    event.stopPropagation();

    if (!whatsapp) {
      onContact(listing);
      return;
    }

    onContact(listing);
  };

  const isOwnListing =
    currentUser?.id &&
    seller_id &&
    currentUser.id === seller_id;

  return (
    <article
      className="cp-listing-card"
      onClick={handleView}
    >

      {/* PRODUCT IMAGE */}

      <div className="cp-listing-image-wrap">

        {productImage && !imageError ? (
          <img
            src={productImage}
            alt={title}
            className="cp-listing-image"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="cp-listing-image-placeholder">
            <ShoppingBag size={38} />
            <span>CampusPlug</span>
          </div>
        )}

        {/* CONDITION */}

        <span className="cp-condition-badge">
          {condition}
        </span>

        {/* FEATURED */}

        {featured && (
          <span className="cp-featured-badge">
            <Star size={11} fill="currentColor" />
            Featured
          </span>
        )}

        {/* SAVE */}

        <button
          type="button"
          className={`cp-save-button ${
            isSaved ? 'saved' : ''
          }`}
          onClick={handleSave}
          aria-label={isSaved ? 'Remove from saved' : 'Save listing'}
          title={isSaved ? 'Remove from saved' : 'Save listing'}
        >
          <Heart
            size={18}
            fill={isSaved ? 'currentColor' : 'none'}
          />
        </button>

      </div>

      {/* PRODUCT INFORMATION */}

      <div className="cp-listing-content">

        <div className="cp-listing-category">
          {category}
        </div>

        <h3 className="cp-listing-title">
          {title}
        </h3>

        <div className="cp-listing-price">
          ₦{formattedPrice}
        </div>

        {/* LOCATION */}

        <div className="cp-listing-meta">
          <MapPin size={13} />
          <span>{location}</span>
        </div>

        {/* SELLER */}

        <div className="cp-listing-seller">
          <div className="cp-seller-avatar">
            {sellerName.charAt(0).toUpperCase()}
          </div>

          <div className="cp-seller-information">
            <span className="cp-seller-label">
              Seller
            </span>

            <strong>{sellerName}</strong>
          </div>

          {created_at && (
            <div className="cp-listing-time">
              <Clock3 size={11} />
              {timeAgo(created_at)}
            </div>
          )}
        </div>

        {/* ACTIONS */}

        <div className="cp-listing-actions">

          <button
            type="button"
            className="cp-listing-view-button"
            onClick={event => {
              event.stopPropagation();
              handleView();
            }}
          >
            <Eye size={15} />
            View
          </button>

          <button
            type="button"
            className="cp-listing-contact-button"
            onClick={handleContact}
            disabled={Boolean(isOwnListing)}
            title={
              isOwnListing
                ? 'This is your listing'
                : 'Contact seller'
            }
          >
            <MessageCircle size={15} />
            Contact
          </button>

        </div>

      </div>

    </article>
  );
};

export default ListingCard;