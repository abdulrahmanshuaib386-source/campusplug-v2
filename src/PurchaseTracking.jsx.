import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  ArrowLeft,
  ShoppingBag,
  CheckCircle,
  RefreshCw
} from 'lucide-react';

export default function PurchaseTracking({ onBack }) {
  const [userId, setUserId] = useState(null);
  const [listings, setListings] = useState([]);
  const [purchasedIds, setPurchasedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    initialize();
  }, []);

  async function initialize() {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (error) throw error;
      if (!data.user) throw new Error('Please log in first.');

      setUserId(data.user.id);
      await loadListings(data.user.id);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadListings(id) {
    setLoading(true);
    setError('');

    try {
      const [listingResult, purchaseResult] = await Promise.all([
        supabase
          .from('listings')
          .select('*')
          .eq('status', 'sold')
          .order('sold_at', { ascending: false }),

        supabase
          .from('purchases')
          .select('listing_id')
          .eq('buyer_id', id)
      ]);

      if (listingResult.error) throw listingResult.error;
      if (purchaseResult.error) throw purchaseResult.error;

      setListings(
        (listingResult.data || []).filter(
          item => item.seller_id !== id
        )
      );

      setPurchasedIds(
        (purchaseResult.data || []).map(
          item => item.listing_id
        )
      );

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }  async function handlePurchase(listing) {
    const confirmed = window.confirm(
      `Confirm that you purchased "${listing.title}" for ₦${Number(
        listing.price
      ).toLocaleString('en-NG')}?`
    );

    if (!confirmed) return;

    setProcessing(listing.id);
    setError('');

    try {
      const { data, error } = await supabase.rpc(
        'record_purchase_v2',
        { p_listing_id: listing.id }
      );

      if (error) throw error;

      if (!data) {
        throw new Error('Purchase could not be recorded.');
      }

      setPurchasedIds(previous => [
        ...previous,
        listing.id
      ]);

      alert('Purchase successfully recorded!');

    } catch (err) {
      setError(err.message);
    } finally {
      setProcessing(null);
    }
  }

  const formatPrice = price =>
    '₦' + Number(price || 0).toLocaleString('en-NG');

  return (
    <div className="purchase-tracking-page">

      <header className="purchase-tracking-header">
        <button onClick={onBack}>
          <ArrowLeft size={19} />
          Back
        </button>

        <div>
          <span>CAMPUSPLUG PURCHASES</span>
          <h1>Confirm Your Purchases</h1>
          <p>
            Select a product you have actually purchased
            to record it in your purchase history.
          </p>
        </div>

        <button
          onClick={() => loadListings(userId)}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="purchase-tracking-error">
          {error}
        </div>
      )}

      {loading ? (
        <p className="purchase-tracking-message">
          Loading sold products...
        </p>
      ) : listings.length === 0 ? (
        <div className="purchase-tracking-empty">
          <ShoppingBag size={35} />
          <h3>No sold products available</h3>
          <p>
            Products marked as sold by other sellers
            will appear here.
          </p>
        </div>
      ) : (
        <div className="purchase-tracking-grid">
          {listings.map(item => {
            const purchased = purchasedIds.includes(item.id);

            return (
              <article
                className="purchase-tracking-card"
                key={item.id}
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                  />
                )}

                <div className="purchase-tracking-content">
                  <span>MARKED AS SOLD</span>

                  <h3>{item.title}</h3>

                  <strong>{formatPrice(item.price)}</strong>

                  <p>{item.location}</p>

                  {purchased ? (
                    <div className="purchase-recorded-label">
                      <CheckCircle size={17} />
                      Purchase Recorded
                    </div>
                  ) : (
                    <button
                      onClick={() => handlePurchase(item)}
                      disabled={processing === item.id}
                    >
                      {processing === item.id
                        ? 'Recording...'
                        : 'I Purchased This'}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

    </div>
  );
}    </div>
  );
}