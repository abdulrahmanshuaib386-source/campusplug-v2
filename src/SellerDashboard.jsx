import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  ArrowLeft,
  Package,
  ShoppingBag,
  TrendingUp,
  MessageCircle,
  RefreshCw
} from 'lucide-react';

export default function SellerDashboard({ onBack, onOpenMessages }) {
  const [userId, setUserId] = useState(null);
  const [listings, setListings] = useState([]);
  const [sales, setSales] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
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
      await loadDashboard(data.user.id);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadDashboard(id) {
    setLoading(true);
    setError('');

    try {
      const results = await Promise.all([
        supabase
          .from('listings')
          .select('*')
          .eq('seller_id', id)
          .order('created_at', { ascending: false }),

        supabase
          .from('purchases')
          .select('*')
          .eq('seller_id', id)
          .order('created_at', { ascending: false }),

        supabase
          .from('conversations')
          .select('*')
          .eq('seller_id', id)
      ]);

      for (const result of results) {
        if (result.error) throw result.error;
      }

      setListings(results[0].data || []);
      setSales(results[1].data || []);
      setEnquiries(results[2].data || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }  async function handleMarkSold(listingId) {
    const confirmed = window.confirm(
      'Are you sure you want to mark this listing as sold?'
    );

    if (!confirmed) return;

    try {
      const { data, error } = await supabase.rpc(
        'mark_listing_sold_v2',
        { p_listing_id: listingId }
      );

      if (error) throw error;

      if (!data) {
        throw new Error(
          'Could not mark this listing as sold. It may already be sold.'
        );
      }

      alert('Listing successfully marked as sold!');
      await loadDashboard(userId);

    } catch (err) {
      alert('Error: ' + err.message);
    }
  }

  const activeListings = listings.filter(
    item => item.status === 'active'
  );

  const soldListings = listings.filter(
    item => item.status === 'sold'
  );

  const formatPrice = price =>
    '₦' + Number(price || 0).toLocaleString('en-NG');

  const formatDate = date =>
    new Date(date).toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

  return (
    <div className="seller-dashboard-page">

      <header className="seller-dashboard-header">
        <button onClick={onBack} className="seller-back-button">
          <ArrowLeft size={20} />
          Back
        </button>

        <div>
          <span>SELLER CENTRE</span>
          <h1>Seller Dashboard</h1>
          <p>Manage your listings and track your sales.</p>
        </div>

        <button
          onClick={() => loadDashboard(userId)}
          className="seller-refresh-button"
          disabled={loading}
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="seller-dashboard-error">
          {error}
        </div>
      )}

      <section className="seller-stats-grid">

        <div className="seller-stat-card">
          <Package size={23} />
          <span>Active Listings</span>
          <strong>{activeListings.length}</strong>
        </div>

        <div className="seller-stat-card">
          <ShoppingBag size={23} />
          <span>Sold Products</span>
          <strong>{soldListings.length}</strong>
        </div>

        <div className="seller-stat-card">
          <TrendingUp size={23} />
          <span>Recorded Sales</span>
          <strong>{sales.length}</strong>
        </div>

        <div className="seller-stat-card">
          <MessageCircle size={23} />
          <span>Buyer Enquiries</span>
          <strong>{enquiries.length}</strong>
        </div>

      </section>      <section className="seller-listings-section">
        <div className="seller-section-heading">
          <div>
            <h2>Your Listings</h2>
            <p>Manage the products you have posted.</p>
          </div>
        </div>

        {loading ? (
          <p className="seller-loading">Loading dashboard...</p>
        ) : listings.length === 0 ? (
          <div className="seller-empty-state">
            <Package size={35} />
            <h3>No listings yet</h3>
            <p>Your products will appear here when you post them.</p>
          </div>
        ) : (
          <div className="seller-listings-grid">
            {listings.map(item => (
              <article className="seller-listing-card" key={item.id}>
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.title}
                  />
                )}

                <div className="seller-listing-content">
                  <span className={`seller-status ${item.status}`}>
                    {item.status}
                  </span>

                  <h3>{item.title}</h3>

                  <strong>{formatPrice(item.price)}</strong>

                  <p>{item.location}</p>

                  <small>
                    Posted: {formatDate(item.created_at)}
                  </small>

                  {item.status === 'active' && (
                    <button
                      className="seller-mark-sold-button"
                      onClick={() => handleMarkSold(item.id)}
                    >
                      Mark as Sold
                    </button>
                  )}

                  {item.status === 'sold' && (
                    <div className="seller-sold-label">
                      This product has been marked as sold.
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="seller-sales-section">
        <h2>Recent Recorded Sales</h2>

        {sales.length === 0 ? (
          <p>No purchases have been recorded yet.</p>
        ) : (
          sales.slice(0, 5).map(sale => (
            <div className="seller-sale-item" key={sale.id}>
              <div>
                <strong>{sale.listing_title}</strong>
                <small>{formatDate(sale.created_at)}</small>
              </div>

              <strong>{formatPrice(sale.purchase_price)}</strong>
            </div>
          ))
        )}
      </section>

      <section className="seller-enquiries-section">
        <h2>Buyer Enquiries</h2>

        <p>
          You have {enquiries.length} conversation
          {enquiries.length === 1 ? '' : 's'} with buyers.
        </p>

        {onOpenMessages && (
          <button onClick={onOpenMessages}>
            <MessageCircle size={17} />
            Open Messages
          </button>
        )}
      </section>

    </div>
  );
}