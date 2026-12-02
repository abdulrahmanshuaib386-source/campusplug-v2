import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import {
  ArrowLeft,
  ShoppingBag,
  Package,
  Clock,
  Store,
  RefreshCw
} from 'lucide-react';

export default function PurchaseHistory({ onBack }) {
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bought');
  const [userId, setUserId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    initialize();
  }, []);

  async function initialize() {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (error) throw error;

      if (!data.user) {
        setError('Please log in to view purchase history.');
        return;
      }

      setUserId(data.user.id);
      await loadPurchases(data.user.id);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadPurchases(id) {
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase
        .from('purchases')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setPurchases(data || []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }  const formatPrice = price =>
    '₦' + Number(price).toLocaleString('en-NG');

  const formatDate = date =>
    new Date(date).toLocaleDateString('en-NG', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });

  const filteredPurchases = purchases.filter(item =>
    activeTab === 'bought'
      ? item.buyer_id === userId
      : item.seller_id === userId
  );

  return (
    <div className="purchase-history-page">

      <header className="purchase-history-header">
        <button onClick={onBack}>
          <ArrowLeft size={20} />
          Back
        </button>

        <h2>Purchase History</h2>

        <button onClick={() => loadPurchases(userId)}>
          <RefreshCw size={18} />
        </button>
      </header>

      <main className="purchase-history-content">

        <div className="purchase-history-intro">
          <ShoppingBag size={30} />

          <div>
            <h2>Your Transactions</h2>
            <p>Keep track of your campus marketplace transactions.</p>
          </div>
        </div>

        <div className="purchase-history-tabs">

          <button
            className={activeTab === 'bought' ? 'active' : ''}
            onClick={() => setActiveTab('bought')}
          >
            <ShoppingBag size={17} />
            Purchased
          </button>

          <button
            className={activeTab === 'sold' ? 'active' : ''}
            onClick={() => setActiveTab('sold')}
          >
            <Store size={17} />
            Sold
          </button>

        </div>

        {loading ? (
          <div className="purchase-history-empty">
            <RefreshCw size={25} />
            <p>Loading transactions...</p>
          </div>
        ) : error ? (
          <div className="purchase-history-error">
            {error}
          </div>
        ) : filteredPurchases.length === 0 ? (
          <div className="purchase-history-empty">
            <Package size={38} />

            <h3>
              {activeTab === 'bought'
                ? 'No purchases yet'
                : 'No recorded sales yet'}
            </h3>

            <p>
              {activeTab === 'bought'
                ? 'Products you purchase will appear here.'
                : 'Products recorded as purchased by buyers will appear here.'}
            </p>
          </div>
        ) : (
          <div className="purchase-history-list">            {filteredPurchases.map(item => (
              <div className="purchase-history-card" key={item.id}>

                <div className="purchase-card-icon">
                  <Package size={25} />
                </div>

                <div className="purchase-card-details">

                  <h3>{item.listing_title}</h3>

                  <strong>
                    {formatPrice(item.purchase_price)}
                  </strong>

                  <div className="purchase-card-meta">
                    <span>
                      <Clock size={13} />
                      {formatDate(item.created_at)}
                    </span>

                    <span>
                      {activeTab === 'bought'
                        ? 'Purchased'
                        : 'Recorded as sold'}
                    </span>
                  </div>

                </div>

              </div>
            ))}

          </div>
        )}

      </main>

    </div>
  );
}