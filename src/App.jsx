import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Auth from './Auth';

import {
  Search, Plus, MapPin, MessageCircle,
  ArrowUpRight, ShoppingBag, Home,
  Utensils, Laptop, BookOpen, Wrench,
  X, Menu, User, List, Pencil, Trash2,
  ImagePlus, Flag, ShieldCheck, AlertTriangle
} from 'lucide-react';

const categories = [
  { name: 'All', icon: ShoppingBag },
  { name: 'Books', icon: BookOpen },
  { name: 'Gadgets', icon: Laptop },
  { name: 'Accommodation', icon: Home },
  { name: 'Food', icon: Utensils },
  { name: 'Services', icon: Wrench }
];

const reportReasons = [
  'Fake listing',
  'Scam or fraud',
  'Wrong information',
  'Inappropriate content',
  'Prohibited item',
  'Other'
];

const fallbackImage =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600';

const formatListing = (item) => ({
  id: item.id,
  sellerId: item.seller_id,
  title: item.title,
  price: item.price,
  category: item.category,
  location: item.location,
  seller: 'Student',
  image: item.image_url || fallbackImage,
  description: item.description,
  phone: item.whatsapp
});

const emptyForm = {
  title: '',
  price: '',
  category: 'Books',
  location: 'ABU Samaru',
  image: '',
  description: '',
  phone: ''
};

function App() {
  const [listings, setListings] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [showMyListings, setShowMyListings] = useState(false);
  const [editingListingId, setEditingListingId] = useState(null);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [editProfile, setEditProfile] = useState(false);

  // Reporting and administration
  const [isAdmin, setIsAdmin] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportingListing, setReportingListing] = useState(null);
  const [reportReason, setReportReason] = useState('Scam or fraud');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  const [showAdmin, setShowAdmin] = useState(false);
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [adminActionLoading, setAdminActionLoading] = useState(null);

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingListing, setSavingListing] = useState(false);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [profileForm, setProfileForm] = useState({
    full_name: '',
    university: '',
    whatsapp: ''
  });

  const [form, setForm] = useState(emptyForm);

  // Authentication
  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
    });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user || null);
      });

    return () => listener.subscription.unsubscribe();
  }, []);

  // Check administrator status
  useEffect(() => {
    const checkAdmin = async () => {
      if (!user) {
        setIsAdmin(false);
        return;
      }

      const { data, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Admin check error:', error.message);
        setIsAdmin(false);
        return;
      }

      setIsAdmin(!!data);
    };

    checkAdmin();
  }, [user]);

  // Fetch profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) {
        setProfile(null);
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Profile loading error:', error.message);
        return;
      }

      setProfile(data);
    };

    fetchProfile();
  }, [user]);

  // Fetch active listings
  useEffect(() => {
    const fetchListings = async () => {
      const { data, error } = await supabase
        .from('listings')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Listings loading error:', error.message);
        return;
      }

      setListings((data || []).map(formatListing));
    };

    if (supabase) fetchListings();
  }, []);

  // Filter marketplace listings
  const filteredListings = listings.filter(item => {
    const matchesCategory =
      activeCategory === 'All' ||
      item.category === activeCategory;

    const term = search.toLowerCase();

    const matchesSearch =
      (item.title || '').toLowerCase().includes(term) ||
      (item.category || '').toLowerCase().includes(term) ||
      (item.location || '').toLowerCase().includes(term);

    return matchesCategory && matchesSearch;
  });

  // Seller's own listings
  const myListings = listings.filter(
    item => item.sellerId === user?.id
  );

  // Select listing image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image.');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must not exceed 5MB.');
      e.target.value = '';
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Reset listing form
  const resetListingForm = () => {
    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }

    setForm(emptyForm);
    setImageFile(null);
    setImagePreview('');
    setEditingListingId(null);
    setShowForm(false);
  };

  // Open new listing form
  const openNewListing = () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setForm(emptyForm);
    setImageFile(null);
    setImagePreview('');
    setEditingListingId(null);
    setShowForm(true);
  };

  // Edit listing
  const handleEditListing = (item) => {
    setForm({
      title: item.title || '',
      price: String(item.price || ''),
      category: item.category || 'Books',
      location: item.location || 'ABU Samaru',
      image: item.image === fallbackImage ? '' : item.image,
      description: item.description || '',
      phone: item.phone || ''
    });

    setImageFile(null);
    setImagePreview(
      item.image === fallbackImage ? '' : item.image
    );

    setEditingListingId(item.id);
    setShowMyListings(false);
    setShowForm(true);
  };

  // Upload image to Supabase Storage
  const uploadListingImage = async () => {
    if (!imageFile) {
      return form.image.trim() || null;
    }

    const fileExtension =
      imageFile.name.split('.').pop()?.toLowerCase() || 'jpg';

    const filePath =
      `${user.id}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${fileExtension}`;

    const { error } = await supabase.storage
      .from('listing-images')
      .upload(filePath, imageFile, {
        cacheControl: '3600',
        upsert: false,
        contentType: imageFile.type
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from('listing-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };  // Publish or update listing
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      alert('Please sign up or log in before posting.');
      setShowAuth(true);
      return;
    }

    setSavingListing(true);

    try {
      const uploadedImage = await uploadListingImage();

      const listingData = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        location: form.location.trim(),
        whatsapp: form.phone.trim(),
        image_url: uploadedImage,
        status: 'active'
      };

      if (editingListingId) {
        const { data, error } = await supabase
          .from('listings')
          .update(listingData)
          .eq('id', editingListingId)
          .eq('seller_id', user.id)
          .select()
          .single();

        if (error) throw error;

        setListings(prev =>
          prev.map(item =>
            item.id === editingListingId
              ? formatListing(data)
              : item
          )
        );

        alert('Your listing has been updated successfully!');
      } else {
        const { data, error } = await supabase
          .from('listings')
          .insert({
            ...listingData,
            seller_id: user.id
          })
          .select()
          .single();

        if (error) throw error;

        setListings(prev => [
          formatListing(data),
          ...prev
        ]);

        alert('Your listing has been published successfully!');
      }

      resetListingForm();

    } catch (error) {
      console.error('Listing error:', error);
      alert('Could not save listing: ' + error.message);
    } finally {
      setSavingListing(false);
    }
  };

  // Delete seller's own listing
  const handleDeleteListing = async (id) => {
    if (!user) return;

    const confirmed = window.confirm(
      'Are you sure you want to delete this listing? This action cannot be undone.'
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from('listings')
      .delete()
      .eq('id', id)
      .eq('seller_id', user.id);

    if (error) {
      alert('Could not delete listing: ' + error.message);
      return;
    }

    setListings(prev =>
      prev.filter(item => item.id !== id)
    );

    alert('Listing deleted successfully!');
  };

  // Open report form
  const openReportForm = (item) => {
    if (!user) {
      alert('Please log in before reporting a listing.');
      setShowAuth(true);
      return;
    }

    if (item.sellerId === user.id) {
      alert("You cannot report your own listing.");
      return;
    }

    setReportingListing(item);
    setReportReason('Scam or fraud');
    setReportDetails('');
    setShowReport(true);
  };

  // Submit listing report
  const handleReportSubmit = async (e) => {
    e.preventDefault();

    if (!user || !reportingListing) return;

    setSubmittingReport(true);

    try {
      const { error } = await supabase
        .from('listing_reports')
        .insert({
          listing_id: reportingListing.id,
          reporter_id: user.id,
          reason: reportReason,
          details: reportDetails.trim() || null
        });

      if (error) throw error;

      alert('Thank you. Your report has been submitted for review.');

      setShowReport(false);
      setReportingListing(null);
      setReportDetails('');

    } catch (error) {
      console.error('Report submission error:', error);
      alert('Could not submit report: ' + error.message);
    } finally {
      setSubmittingReport(false);
    }
  };

  // Fetch reports for administrator
  const fetchReports = async () => {
    if (!user || !isAdmin) return;

    setLoadingReports(true);

    try {
      const { data, error } = await supabase
        .from('listing_reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const reportRows = data || [];

      const listingIds = [
        ...new Set(reportRows.map(report => report.listing_id))
      ];

      let listingMap = {};

      if (listingIds.length > 0) {
        const { data: listingData, error: listingError } =
          await supabase
            .from('listings')
            .select('id, title, price, status, seller_id')
            .in('id', listingIds);

        if (listingError) throw listingError;

        listingMap = Object.fromEntries(
          (listingData || []).map(item => [item.id, item])
        );
      }

      setReports(
        reportRows.map(report => ({
          ...report,
          listing: listingMap[report.listing_id] || null
        }))
      );

    } catch (error) {
      console.error('Reports loading error:', error);
      alert('Could not load reports: ' + error.message);
    } finally {
      setLoadingReports(false);
    }
  };

  // Open administrator dashboard
  const openAdminDashboard = async () => {
    if (!isAdmin) {
      alert('You do not have administrator access.');
      return;
    }

    setShowAdmin(true);
    await fetchReports();
  };

  // Update report status
  const updateReportStatus = async (reportId, newStatus) => {
    if (!isAdmin) return;

    setAdminActionLoading(reportId);

    try {
      const { error } = await supabase
        .from('listing_reports')
        .update({ status: newStatus })
        .eq('id', reportId);

      if (error) throw error;

      setReports(prev =>
        prev.map(report =>
          report.id === reportId
            ? { ...report, status: newStatus }
            : report
        )
      );

      alert('Report status updated successfully.');

    } catch (error) {
      console.error('Report update error:', error);
      alert('Could not update report: ' + error.message);
    } finally {
      setAdminActionLoading(null);
    }
  };

  // Remove reported listing from marketplace
  const removeReportedListing = async (report) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      'Remove this listing from the marketplace? It will no longer appear to students.'
    );

    if (!confirmed) return;

    setAdminActionLoading(report.id);

    try {
      const { error } = await supabase
        .from('listings')
        .update({ status: 'removed' })
        .eq('id', report.listing_id);

      if (error) throw error;

      const { error: reportError } = await supabase
        .from('listing_reports')
        .update({ status: 'action_taken' })
        .eq('id', report.id);

      if (reportError) throw reportError;

      setListings(prev =>
        prev.filter(item => item.id !== report.listing_id)
      );

      setReports(prev =>
        prev.map(item =>
          item.id === report.id
            ? {
                ...item,
                status: 'action_taken',
                listing: item.listing
                  ? { ...item.listing, status: 'removed' }
                  : null
              }
            : item
        )
      );

      alert('Listing removed from the marketplace.');

    } catch (error) {
      console.error('Moderation error:', error);
      alert('Could not remove listing: ' + error.message);
    } finally {
      setAdminActionLoading(null);
    }
  };

  // Open profile editor
  const openProfileEditor = () => {
    setProfileForm({
      full_name:
        profile?.full_name || user?.user_metadata?.full_name || '',
      university:
        profile?.university || user?.user_metadata?.university || '',
      whatsapp:
        profile?.whatsapp || user?.user_metadata?.whatsapp || ''
    });

    setEditProfile(true);
  };

  // Save profile
  const handleProfileSave = async (e) => {
    e.preventDefault();

    if (!user) return;

    setSavingProfile(true);

    try {
      const { data, error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          full_name: profileForm.full_name.trim(),
          university: profileForm.university.trim(),
          whatsapp: profileForm.whatsapp.trim()
        }, {
          onConflict: 'id'
        })
        .select()
        .single();

      if (error) throw error;

      setProfile(data);
      setEditProfile(false);

      alert('Profile updated successfully!');

    } catch (error) {
      console.error('Profile update error:', error);
      alert('Could not update profile: ' + error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const formatPrice = price =>
    '₦' + Number(price).toLocaleString('en-NG');  return (
    <div className="app">

      {/* Navigation */}
      <header className="navbar">
        <a href="#" className="logo">
          Campus<span>Plug</span><b>.</b>
        </a>

        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <a href="#marketplace" onClick={() => setMobileMenu(false)}>
            Marketplace
          </a>
          <a href="#categories" onClick={() => setMobileMenu(false)}>
            Categories
          </a>
          <a href="#about" onClick={() => setMobileMenu(false)}>
            About
          </a>
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <button
                className="outline-button"
                onClick={() => {
                  setShowMyListings(true);
                  setMobileMenu(false);
                }}
              >
                <List size={17} /> My Listings
              </button>

              <button
                className="outline-button"
                onClick={() => {
                  setShowProfile(true);
                  setEditProfile(false);
                }}
              >
                <User size={17} /> My Profile
              </button>

              {isAdmin && (
                <button
                  className="outline-button"
                  onClick={openAdminDashboard}
                >
                  <ShieldCheck size={17} /> Admin
                </button>
              )}

              <button
                className="outline-button"
                onClick={async () => {
                  await supabase.auth.signOut();
                  setUser(null);
                  setProfile(null);
                  setIsAdmin(false);
                  setShowProfile(false);
                  setShowMyListings(false);
                  setShowAdmin(false);
                  setEditProfile(false);
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <button
              className="outline-button"
              onClick={() => setShowAuth(true)}
            >
              Sign up / Log in
            </button>
          )}

          <button
            className="sell-button"
            onClick={openNewListing}
          >
            <Plus size={18} /> Sell an item
          </button>

          <button
            className="menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <main>

        {/* Hero */}
        <section className="hero">
          <div className="hero-content">
            <span className="eyebrow">
              THE STUDENT MARKETPLACE
            </span>

            <h1>
              Your Campus.<br />
              Your <span>Marketplace.</span>
            </h1>

            <p>
              Buy, sell and discover everything you need
              around your campus. All in one place.
            </p>

            <a href="#marketplace" className="hero-button">
              Explore marketplace <ArrowUpRight size={18} />
            </a>

            <div className="hero-location">
              <MapPin size={16} />
              Starting at ABU Zaria, Samaru
            </div>
          </div>

          <div className="hero-decoration">
            <div className="hero-card">
              <ShoppingBag size={48} />
              <h3>Campus life, simplified.</h3>
              <p>Find what you need. Sell what you don't.</p>
              <span>✳ CampusPlug</span>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="categories-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="eyebrow">DISCOVER</span>
              <h2>Explore categories</h2>
            </div>
          </div>

          <div className="category-list">
            {categories.map(category => {
              const Icon = category.icon;

              return (
                <button
                  key={category.name}
                  className={
                    activeCategory === category.name
                      ? 'category active'
                      : 'category'
                  }
                  onClick={() => setActiveCategory(category.name)}
                >
                  <Icon size={19} />
                  {category.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Marketplace */}
        <section className="marketplace-section" id="marketplace">
          <div className="marketplace-heading">
            <div>
              <span className="eyebrow">CAMPUS MARKETPLACE</span>
              <h2>Find your next deal.</h2>
              <p>Discover items and services from fellow students.</p>
            </div>

            <button
              className="outline-button"
              onClick={openNewListing}
            >
              <Plus size={17} /> Post a listing
            </button>
          </div>

          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search books, gadgets, food..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div className="listing-grid">
            {filteredListings.map(item => (
              <article className="listing-card" key={item.id}>
                <div className="listing-image">
                  <img
                    src={item.image}
                    alt={item.title}
                    onError={e => {
                      e.currentTarget.src = fallbackImage;
                    }}
                  />

                  <span className="listing-category">
                    {item.category}
                  </span>
                </div>

                <div className="listing-details">
                  <h3>{item.title}</h3>
                  <strong>{formatPrice(item.price)}</strong>

                  <div className="listing-location">
                    <MapPin size={14} />
                    {item.location}
                  </div>

                  <p>{item.description}</p>

                  <a
                    className="contact-button"
                    href={`https://wa.me/${String(item.phone || '').replace(/\D/g, '')}?text=${encodeURIComponent(`Hello, I'm interested in your listing: ${item.title}`)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle size={17} />
                    Contact seller
                  </a>

                  {user && item.sellerId !== user.id && (
                    <button
                      className="report-button"
                      onClick={() => openReportForm(item)}
                    >
                      <Flag size={15} />
                      Report listing
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>

          {filteredListings.length === 0 && (
            <div className="empty-state">
              <Search size={35} />
              <h3>No listings found</h3>
              <p>Try another search or select a different category.</p>
            </div>
          )}
        </section>

        {/* Sell banner */}
        <section className="sell-banner" id="about">
          <div>
            <span className="eyebrow">GOT SOMETHING TO SELL?</span>
            <h2>Your next customer might be on campus.</h2>
            <p>Put your products and services in front of students.</p>
          </div>

          <button
            className="sell-button light"
            onClick={openNewListing}
          >
            Start selling <ArrowUpRight size={18} />
          </button>
        </section>

      </main>

      {/* Footer */}
      <footer>
        <a href="#" className="logo">
          Campus<span>Plug</span><b>.</b>
        </a>

        <p>Your campus. Your marketplace.</p>
        <small>© 2026 CampusPlug. Built for students.</small>
      </footer>

      {/* Create/Edit Listing Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={resetListingForm}
            >
              <X />
            </button>

            <span className="eyebrow">SELL ON CAMPUSPLUG</span>

            <h2>
              {editingListingId
                ? 'Edit your listing'
                : 'Create a listing'}
            </h2>

            <p>
              {editingListingId
                ? 'Update your product or service details.'
                : 'Tell students what you have to offer.'}
            </p>

            <form onSubmit={handleSubmit}>
              <label>Item or service name</label>
              <input
                required
                placeholder="e.g. Samsung Galaxy phone"
                value={form.title}
                onChange={e =>
                  setForm({ ...form, title: e.target.value })
                }
              />

              <label>Price (₦)</label>
              <input
                required
                type="number"
                min="1"
                placeholder="e.g. 25000"
                value={form.price}
                onChange={e =>
                  setForm({ ...form, price: e.target.value })
                }
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={e =>
                  setForm({ ...form, category: e.target.value })
                }
              >
                {categories
                  .filter(c => c.name !== 'All')
                  .map(c => (
                    <option key={c.name}>{c.name}</option>
                  ))}
              </select>

              <label>Campus location</label>
              <input
                required
                value={form.location}
                onChange={e =>
                  setForm({ ...form, location: e.target.value })
                }
              />

              <label>WhatsApp number (with country code)</label>
              <input
                required
                placeholder="2348012345678"
                value={form.phone}
                onChange={e =>
                  setForm({ ...form, phone: e.target.value })
                }
              />

              <label>Product Image</label>

              <label
                htmlFor="listing-image-input"
                className="image-upload-box"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '10px',
                  padding: '20px',
                  border: '2px dashed #ccc',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  marginBottom: '15px',
                  textAlign: 'center'
                }}
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Product preview"
                    style={{
                      width: '100%',
                      maxHeight: '220px',
                      objectFit: 'contain',
                      borderRadius: '8px'
                    }}
                  />
                ) : (
                  <>
                    <ImagePlus size={35} />
                    <strong>Select a product image</strong>
                    <small>JPG, PNG or WebP · Maximum 5MB</small>
                  </>
                )}
              </label>

              <input
                id="listing-image-input"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />

              {imagePreview && (
                <button
                  type="button"
                  onClick={() => {
                    if (imagePreview.startsWith('blob:')) {
                      URL.revokeObjectURL(imagePreview);
                    }

                    setImageFile(null);
                    setImagePreview('');
                    setForm({ ...form, image: '' });
                  }}
                  style={{
                    marginBottom: '15px',
                    padding: '8px 12px',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  Remove image
                </button>
              )}

              <label>Description</label>
              <textarea
                required
                placeholder="Describe your item or service..."
                value={form.description}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
              />

              <button
                className="submit-button"
                type="submit"
                disabled={savingListing}
              >
                {savingListing
                  ? 'Uploading and saving...'
                  : editingListingId
                    ? 'Save Changes'
                    : 'Publish listing'}

                {!savingListing && <ArrowUpRight size={18} />}
              </button>
            </form>
          </div>
        </div>
      )}      {/* My Listings Modal */}
      {showMyListings && user && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={() => setShowMyListings(false)}
            >
              <X />
            </button>

            <span className="eyebrow">SELLER DASHBOARD</span>
            <h2>My Listings</h2>

            <p>Manage the products and services you've posted.</p>

            {myListings.length === 0 ? (
              <div className="empty-state">
                <ShoppingBag size={35} />
                <h3>No listings yet</h3>
                <p>Your published listings will appear here.</p>

                <button
                  className="submit-button"
                  onClick={() => {
                    setShowMyListings(false);
                    openNewListing();
                  }}
                >
                  Post Your First Listing
                </button>
              </div>
            ) : (
              <div className="my-listings-grid">
                {myListings.map(item => (
                  <div className="my-listing-card" key={item.id}>
                    <img
                      src={item.image}
                      alt={item.title}
                      style={{
                        width: '100%',
                        height: '130px',
                        objectFit: 'cover',
                        borderRadius: '8px'
                      }}
                    />

                    <h3>{item.title}</h3>
                    <p>{formatPrice(item.price)}</p>
                    <p>{item.category} · {item.location}</p>

                    <div className="listing-actions">
                      <button
                        onClick={() => handleEditListing(item)}
                      >
                        <Pencil size={15} /> Edit
                      </button>

                      <button
                        onClick={() => handleDeleteListing(item.id)}
                      >
                        <Trash2 size={15} /> Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      )}

      {/* Report Listing Modal */}
      {showReport && reportingListing && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={() => {
                setShowReport(false);
                setReportingListing(null);
              }}
            >
              <X />
            </button>

            <span className="eyebrow">
              CAMPUSPLUG SAFETY
            </span>

            <h2>Report Listing</h2>

            <p>
              Reporting: <strong>{reportingListing.title}</strong>
            </p>

            <form onSubmit={handleReportSubmit}>
              <label>Why are you reporting this listing?</label>

              <select
                value={reportReason}
                onChange={e => setReportReason(e.target.value)}
                required
              >
                {reportReasons.map(reason => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>

              <label>Additional details (optional)</label>

              <textarea
                placeholder="Tell us more about the issue..."
                value={reportDetails}
                onChange={e => setReportDetails(e.target.value)}
                maxLength={1000}
              />

              <button
                type="submit"
                className="submit-button"
                disabled={submittingReport}
              >
                {submittingReport
                  ? 'Submitting report...'
                  : 'Submit Report'}

                {!submittingReport && <Flag size={17} />}
              </button>
            </form>

            <p style={{
              fontSize: '12px',
              color: '#777',
              marginTop: '12px'
            }}>
              Reports are reviewed by the CampusPlug administration team.
            </p>

          </div>
        </div>
      )}

      {/* Admin Dashboard */}
      {showAdmin && isAdmin && (
        <div className="modal-overlay">
          <div
            className="listing-modal"
            style={{ maxWidth: '750px' }}
          >

            <button
              className="close-modal"
              onClick={() => setShowAdmin(false)}
            >
              <X />
            </button>

            <span className="eyebrow">
              <ShieldCheck size={16} /> ADMINISTRATION
            </span>

            <h2>Admin Dashboard</h2>

            <p>
              Review reports and help keep CampusPlug safe.
            </p>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              margin: '20px 0'
            }}>
              <div>
                <strong style={{ fontSize: '28px' }}>
                  {reports.filter(r => r.status === 'pending').length}
                </strong>
                <p>Pending reports</p>
              </div>

              <button
                className="outline-button"
                onClick={fetchReports}
                disabled={loadingReports}
              >
                {loadingReports ? 'Refreshing...' : 'Refresh reports'}
              </button>
            </div>

            {loadingReports ? (
              <div className="empty-state">
                <p>Loading reports...</p>
              </div>
            ) : reports.length === 0 ? (
              <div className="empty-state">
                <ShieldCheck size={35} />
                <h3>No reports yet</h3>
                <p>New student reports will appear here.</p>
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gap: '16px'
              }}>
                {reports.map(report => (
                  <div
                    key={report.id}
                    style={{
                      border: '1px solid #e5e5e5',
                      borderRadius: '12px',
                      padding: '16px'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '10px'
                    }}>
                      <strong>{report.reason}</strong>

                      <span style={{
                        padding: '5px 10px',
                        borderRadius: '20px',
                        background:
                          report.status === 'pending'
                            ? '#fff3cd'
                            : report.status === 'action_taken'
                              ? '#f8d7da'
                              : '#d1e7dd',
                        fontSize: '12px'
                      }}>
                        {report.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>

                    <h3 style={{ marginTop: '12px' }}>
                      {report.listing?.title || 'Listing unavailable'}
                    </h3>

                    {report.listing && (
                      <>
                        <p>
                          Price: {formatPrice(report.listing.price)}
                        </p>

                        <p>
                          Listing status: {report.listing.status}
                        </p>
                      </>
                    )}

                    <p style={{
                      marginTop: '10px',
                      lineHeight: '1.6'
                    }}>
                      {report.details || 'No additional details provided.'}
                    </p>

                    <small style={{ color: '#777' }}>
                      Reported: {new Date(
                        report.created_at
                      ).toLocaleString()}
                    </small>

                    {report.status === 'pending' && (
                      <div style={{
                        display: 'flex',
                        gap: '10px',
                        flexWrap: 'wrap',
                        marginTop: '15px'
                      }}>
                        <button
                          className="outline-button"
                          disabled={adminActionLoading === report.id}
                          onClick={() =>
                            updateReportStatus(report.id, 'reviewed')
                          }
                        >
                          Mark Reviewed
                        </button>

                        <button
                          className="outline-button"
                          disabled={adminActionLoading === report.id}
                          onClick={() =>
                            updateReportStatus(report.id, 'dismissed')
                          }
                        >
                          Dismiss
                        </button>

                        {report.listing && (
                          <button
                            className="submit-button"
                            style={{ background: '#b42318' }}
                            disabled={adminActionLoading === report.id}
                            onClick={() =>
                              removeReportedListing(report)
                            }
                          >
                            {adminActionLoading === report.id
                              ? 'Processing...'
                              : 'Remove Listing'}
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    )}

                    {report.status === 'reviewed' && report.listing && (
                      <button
                        className="submit-button"
                        style={{
                          background: '#b42318',
                          marginTop: '15px'
                        }}
                        disabled={adminActionLoading === report.id}
                        onClick={() =>
                          removeReportedListing(report)
                        }
                      >
                        Remove Listing <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>
      )}

      {/* Profile Modal */}
      {showProfile && user && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={() => {
                setShowProfile(false);
                setEditProfile(false);
              }}
            >
              <X />
            </button>

            <span className="eyebrow">YOUR ACCOUNT</span>
            <h2>My Profile</h2>

            {editProfile ? (
              <form onSubmit={handleProfileSave}>
                <label>Full name</label>
                <input
                  required
                  value={profileForm.full_name}
                  onChange={e =>
                    setProfileForm({
                      ...profileForm,
                      full_name: e.target.value
                    })
                  }
                />

                <label>University</label>
                <input
                  value={profileForm.university}
                  onChange={e =>
                    setProfileForm({
                      ...profileForm,
                      university: e.target.value
                    })
                  }
                />

                <label>WhatsApp number</label>
                <input
                  value={profileForm.whatsapp}
                  onChange={e =>
                    setProfileForm({
                      ...profileForm,
                      whatsapp: e.target.value
                    })
                  }
                />

                <button
                  className="submit-button"
                  type="submit"
                  disabled={savingProfile}
                >
                  {savingProfile ? 'Saving...' : 'Save Profile'}
                </button>
              </form>
            ) : (
              <div className="profile-details">
                <h3>
                  {profile?.full_name ||
                    user.user_metadata?.full_name ||
                    'Student'}
                </h3>

                <p>{user.email}</p>

                <p>
                  {profile?.university || 'University not added'}
                </p>

                <p>
                  {profile?.whatsapp || 'WhatsApp number not added'}
                </p>

                <button
                  className="submit-button"
                  onClick={openProfileEditor}
                >
                  <Pencil size={17} /> Edit Profile
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Authentication Modal */}
      {showAuth && (
        <Auth
          onClose={() => setShowAuth(false)}
          onAuthSuccess={() => setShowAuth(false)}
        />
      )}

    </div>
  );
}

export default App;