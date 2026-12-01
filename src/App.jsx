import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Auth from './Auth';
import Notifications from './Notifications';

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

  // Authentication and profile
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

  // Remove reported listing and notify its seller
  const removeReportedListing = async (report) => {
    if (!isAdmin) return;

    const confirmed = window.confirm(
      'Remove this listing from the marketplace? It will no longer appear to students.'
    );

    if (!confirmed) return;

    setAdminActionLoading(report.id);

    try {
      const { data: listingData, error: listingFetchError } =
        await supabase
          .from('listings')
          .select('id, title, seller_id')
          .eq('id', report.listing_id)
          .maybeSingle();

      if (listingFetchError) throw listingFetchError;

      if (!listingData) {
        throw new Error('The listing could not be found.');
      }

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

      // Notify the seller about the moderation action
      const { error: notificationError } = await supabase
        .from('notifications')
        .insert({
          user_id: listingData.seller_id,
          title: 'Listing removed',
          message: `Your listing "${listingData.title}" has been removed from CampusPlug following an administrative review.`,
          type: 'listing_removed',
          related_listing_id: listingData.id
        });

      if (notificationError) {
        console.error(
          'Seller notification error:',
          notificationError.message
        );
      }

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

      alert(
        notificationError
          ? 'Listing removed, but the seller notification could not be sent.'
          : 'Listing removed and seller notified successfully.'
      );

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
    '₦' + Number(price).toLocaleString('en-NG');

  return (
    <div className="app">  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">

          <a href="#" className="logo">
            <span className="logo-icon">
              <ShoppingBag size={22} />
            </span>
            <span>Campus<span>Plug</span></span>
          </a>

          <div className={`nav-links ${mobileMenu ? 'active' : ''}`}>
            <a href="#home" onClick={() => setMobileMenu(false)}>
              Home
            </a>
            <a href="#marketplace" onClick={() => setMobileMenu(false)}>
              Marketplace
            </a>
            <a href="#categories" onClick={() => setMobileMenu(false)}>
              Categories
            </a>
          </div>

          <div className="nav-actions">

            {user ? (
              <>
                <Notifications user={user} />

                <button
                  className="nav-button"
                  onClick={() => setShowMyListings(true)}
                >
                  <List size={17} />
                  My Listings
                </button>

                <button
                  className="nav-button"
                  onClick={() => setShowProfile(true)}
                >
                  <User size={17} />
                  My Profile
                </button>

                {isAdmin && (
                  <button
                    className="nav-button admin-nav-button"
                    onClick={openAdminDashboard}
                  >
                    <ShieldCheck size={17} />
                    Admin
                  </button>
                )}

                <button
                  className="nav-button logout-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>

                <button
                  className="sell-button"
                  onClick={openNewListing}
                >
                  <Plus size={17} />
                  Sell
                </button>
              </>
            ) : (
              <button
                className="sell-button"
                onClick={() => setShowAuth(true)}
              >
                Login / Sign Up
              </button>
            )}

          </div>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X size={24} /> : <Menu size={24} />}
          </button>

        </div>
      </nav>


      {/* Hero Section */}
      <section className="hero" id="home">
        <div className="hero-content">

          <span className="hero-tag">
            THE STUDENT MARKETPLACE
          </span>

          <h1>
            Your Campus.
            <br />
            Your Marketplace.
            <br />
            <span>Your Opportunity.</span>
          </h1>

          <p>
            Buy, sell, discover services and connect with students
            around your campus. Everything you need, all in one place.
          </p>

          <div className="hero-actions">
            <a href="#marketplace" className="hero-primary-button">
              Explore Marketplace
              <ArrowUpRight size={18} />
            </a>

            <button
              className="hero-secondary-button"
              onClick={() => {
                if (user) {
                  openNewListing();
                } else {
                  setShowAuth(true);
                }
              }}
            >
              Start Selling
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <strong>{listings.length}+</strong>
              <span>Listings</span>
            </div>

            <div>
              <strong>ABU</strong>
              <span>Campus Community</span>
            </div>

            <div>
              <strong>24/7</strong>
              <span>Access</span>
            </div>
          </div>

        </div>
      </section>


      {/* Categories */}
      <section className="categories-section" id="categories">
        <div className="section-heading">
          <span className="eyebrow">EXPLORE</span>
          <h2>Browse Categories</h2>
          <p>Find what you need around campus.</p>
        </div>

        <div className="categories-grid">
          {categories.map(category => {
            const Icon = category.icon;

            return (
              <button
                key={category.name}
                className={`category-card ${
                  selectedCategory === category.name ? 'selected' : ''
                }`}
                onClick={() => {
                  setSelectedCategory(category.name);
                  document
                    .getElementById('marketplace')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span className="category-icon">
                  <Icon size={24} />
                </span>

                <span>{category.name}</span>
              </button>
            );
          })}
        </div>
      </section>


      {/* Marketplace */}
      <section className="marketplace-section" id="marketplace">

        <div className="section-heading marketplace-heading">
          <div>
            <span className="eyebrow">CAMPUSPLUG MARKETPLACE</span>
            <h2>Discover What's Available</h2>
            <p>Explore products and services offered by students.</p>
          </div>

          <button
            className="sell-button"
            onClick={() => {
              if (user) {
                openNewListing();
              } else {
                setShowAuth(true);
              }
            }}
          >
            <Plus size={17} />
            Create Listing
          </button>
        </div>


        {/* Search */}
        <div className="marketplace-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search products, services..."
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
          />

          {searchTerm && (
            <button onClick={() => setSearchTerm('')}>
              <X size={18} />
            </button>
          )}
        </div>


        {/* Active Category */}
        <div className="marketplace-filter">
          {categories.map(category => (
            <button
              key={category.name}
              className={
                selectedCategory === category.name ? 'active' : ''
              }
              onClick={() => setSelectedCategory(category.name)}
            >
              {category.name}
            </button>
          ))}
        </div>


        {/* Listings */}
        {loading ? (
          <div className="loading-state">
            <p>Loading marketplace...</p>
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="empty-state">
            <ShoppingBag size={42} />
            <h3>No listings found</h3>
            <p>
              Try another search or category. Be the first to post
              something if nothing is available.
            </p>

            <button
              className="sell-button"
              onClick={() => {
                if (user) {
                  openNewListing();
                } else {
                  setShowAuth(true);
                }
              }}
            >
              <Plus size={17} />
              Create a Listing
            </button>
          </div>
        ) : (
          <div className="listings-grid">
            {filteredListings.map(item => (
              <div className="listing-card" key={item.id}>

                <div className="listing-image">
                  <img
                    src={item.image_url || fallbackImage}
                    alt={item.title}
                    onError={event => {
                      event.currentTarget.src = fallbackImage;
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

                  <p className="listing-description">
                    {item.description}
                  </p>

                  <div className="listing-card-actions">

                    <a
                      href={`https://wa.me/${String(item.whatsapp || '').replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-seller-button"
                    >
                      <MessageCircle size={16} />
                      Contact Seller
                    </a>

                    {user && user.id !== item.seller_id && (
                      <button
                        className="report-listing-button"
                        onClick={() => openReportForm(item)}
                        title="Report listing"
                      >
                        <Flag size={16} />
                      </button>
                    )}

                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

      </section>


      {/* Sell Banner */}
      <section className="sell-banner">
        <div>
          <span className="eyebrow">GOT SOMETHING TO OFFER?</span>
          <h2>Turn Your Campus Hustle Into Opportunity.</h2>
          <p>
            Reach other students, showcase your products and grow
            your business with CampusPlug.
          </p>
        </div>

        <button
          className="sell-button"
          onClick={() => {
            if (user) {
              openNewListing();
            } else {
              setShowAuth(true);
            }
          }}
        >
          Start Selling
          <ArrowUpRight size={18} />
        </button>
      </section>


      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">

          <div className="footer-brand">
            <h2>CampusPlug</h2>
            <p>
              Connecting students through opportunities,
              products and services.
            </p>
          </div>

          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#marketplace">Marketplace</a>
            <a href="#categories">Categories</a>
          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} CampusPlug. All rights reserved.
          </p>
          <span>Built for students, powered by opportunity.</span>
        </div>
      </footer>


      {/* Create / Edit Listing Modal */}
      {showListingModal && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={() => {
                setShowListingModal(false);
                resetForm();
              }}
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

              <label>Listing Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={event =>
                  setFormData({
                    ...formData,
                    title: event.target.value
                  })
                }
                placeholder="What are you selling?"
                required
              />

              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={event =>
                  setFormData({
                    ...formData,
                    description: event.target.value
                  })
                }
                placeholder="Describe your product or service..."
                required
              />

              <label>Category</label>
              <select
                value={formData.category}
                onChange={event =>
                  setFormData({
                    ...formData,
                    category: event.target.value
                  })
                }
                required
              >
                <option value="">Select a category</option>
                {categories
                  .filter(category => category.name !== 'All')
                  .map(category => (
                    <option
                      key={category.name}
                      value={category.name}
                    >
                      {category.name}
                    </option>
                  ))}
              </select>

              <label>Price (₦)</label>
              <input
                type="number"
                min="0"
                value={formData.price}
                onChange={event =>
                  setFormData({
                    ...formData,
                    price: event.target.value
                  })
                }
                placeholder="Enter price"
                required
              />

              <label>Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={event =>
                  setFormData({
                    ...formData,
                    location: event.target.value
                  })
                }
                placeholder="e.g. ABU Samaru"
                required
              />

              <label>Condition</label>
              <select
                value={formData.condition}
                onChange={event =>
                  setFormData({
                    ...formData,
                    condition: event.target.value
                  })
                }
                required
              >
                <option value="">Select condition</option>
                <option value="New">New</option>
                <option value="Used">Used</option>
                <option value="Service">Service</option>
              </select>

              <label>WhatsApp Number</label>
              <input
                type="tel"
                value={formData.whatsapp}
                onChange={event =>
                  setFormData({
                    ...formData,
                    whatsapp: event.target.value
                  })
                }
                placeholder="e.g. 08012345678"
                required
              />

              <label>Listing Image</label>
              <label className="image-upload-box">
                <ImagePlus size={25} />
                <span>
                  {imageFile
                    ? imageFile.name
                    : 'Choose an image from your device'}
                </span>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  hidden
                />
              </label>

              {imagePreview && (
                <div className="image-preview">
                  <img src={imagePreview} alt="Listing preview" />
                </div>
              )}

              <button
                type="submit"
                className="submit-listing-button"
                disabled={submitting}
              >
                {submitting
                  ? 'Please wait...'
                  : editingListingId
                    ? 'Save Changes'
                    : 'Publish Listing'}
              </button>

            </form>
          </div>
        </div>
      )}


      {/* My Listings Modal */}
      {showMyListings && (
        <div className="modal-overlay">
          <div className="listing-modal my-listings-modal">

            <button
              className="close-modal"
              onClick={() => setShowMyListings(false)}
            >
              <X />
            </button>

            <span className="eyebrow">YOUR CAMPUSPLUG ACCOUNT</span>
            <h2>My Listings</h2>
            <p>Manage the products and services you have posted.</p>

            <div className="my-listings-container">
              {listings.filter(item => item.seller_id === user?.id).length === 0 ? (
                <div className="empty-state">
                  <ShoppingBag size={35} />
                  <h3>No listings yet</h3>
                  <p>Your listings will appear here.</p>
                </div>
              ) : (
                listings
                  .filter(item => item.seller_id === user?.id)
                  .map(item => (
                    <div className="my-listing-item" key={item.id}>

                      <img
                        src={item.image_url || fallbackImage}
                        alt={item.title}
                        onError={event => {
                          event.currentTarget.src = fallbackImage;
                        }}
                      />

                      <div className="my-listing-info">
                        <h3>{item.title}</h3>
                        <strong>{formatPrice(item.price)}</strong>
                        <span>{item.category}</span>
                      </div>

                      <div className="my-listing-actions">
                        <button
                          onClick={() => {
                            setShowMyListings(false);
                            openEditListing(item);
                          }}
                          title="Edit listing"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDeleteListing(item.id)}
                          title="Delete listing"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                    </div>
                  ))
              )}
            </div>

          </div>
        </div>
      )}


      {/* Report Listing Modal */}      {showReport && reportingListing && (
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
              Help us keep CampusPlug safe by reporting suspicious
              or inappropriate listings.
            </p>

            <form onSubmit={handleReportSubmit}>

              <div className="reporting-listing-info">
                <strong>{reportingListing.title}</strong>
              </div>

              <label>Reason for report</label>

              <select
                value={reportReason}
                onChange={event => setReportReason(event.target.value)}
                required
              >
                <option value="">Select a reason</option>
                {reportReasons.map(reason => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>

              <label>Additional details (optional)</label>

              <textarea
                value={reportDetails}
                onChange={event => setReportDetails(event.target.value)}
                placeholder="Tell us more about the issue..."
              />

              <button
                type="submit"
                className="submit-listing-button"
                disabled={reportSubmitting}
              >
                {reportSubmitting ? 'Submitting...' : 'Submit Report'}
              </button>

            </form>
          </div>
        </div>
      )}


      {/* Admin Dashboard */}
      {showAdmin && isAdmin && (
        <div className="modal-overlay">
          <div className="listing-modal admin-modal">

            <button
              className="close-modal"
              onClick={() => setShowAdmin(false)}
            >
              <X />
            </button>

            <span className="eyebrow">
              CAMPUSPLUG ADMINISTRATION
            </span>

            <h2>Admin Dashboard</h2>

            <p>
              Review reports and take appropriate moderation actions.
            </p>

            <div className="admin-report-summary">
              <div>
                <strong>{reports.length}</strong>
                <span>Total Reports</span>
              </div>

              <div>
                <strong>
                  {reports.filter(report => report.status === 'pending').length}
                </strong>
                <span>Pending</span>
              </div>

              <div>
                <strong>
                  {reports.filter(report => report.status === 'action_taken').length}
                </strong>
                <span>Actions Taken</span>
              </div>
            </div>

            <div className="admin-reports-list">

              {reportsLoading ? (
                <p className="notification-empty">
                  Loading reports...
                </p>
              ) : reports.length === 0 ? (
                <div className="empty-state">
                  <ShieldCheck size={35} />
                  <h3>No reports found</h3>
                  <p>There are currently no reports to review.</p>
                </div>
              ) : (
                reports.map(report => (
                  <div className="admin-report-card" key={report.id}>

                    <div className="admin-report-heading">
                      <div>
                        <span className="eyebrow">
                          REPORT #{String(report.id).slice(0, 8)}
                        </span>

                        <h3>
                          {report.listings?.title || 'Listing unavailable'}
                        </h3>
                      </div>

                      <span className={`report-status ${report.status}`}>
                        {report.status?.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="admin-report-details">
                      <p>
                        <strong>Reason:</strong> {report.reason}
                      </p>

                      {report.details && (
                        <p>
                          <strong>Details:</strong> {report.details}
                        </p>
                      )}

                      <small>
                        Reported: {new Date(report.created_at).toLocaleString()}
                      </small>
                    </div>

                    <div className="admin-report-actions">

                      <button
                        onClick={() => updateReportStatus(report.id, 'reviewed')}
                        disabled={report.status === 'reviewed'}
                      >
                        Mark Reviewed
                      </button>

                      <button
                        onClick={() => updateReportStatus(report.id, 'dismissed')}
                        disabled={report.status === 'dismissed'}
                      >
                        Dismiss
                      </button>

                      <button
                        className="remove-reported-listing"
                        onClick={() => removeReportedListing(report)}
                        disabled={report.status === 'action_taken'}
                      >
                        <Trash2 size={15} />
                        Remove Listing
                      </button>

                    </div>

                  </div>
                ))
              )}

            </div>

          </div>
        </div>
      )}


      {/* Profile Modal */}
      {showProfile && user && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={() => setShowProfile(false)}
            >
              <X />
            </button>

            <span className="eyebrow">
              YOUR ACCOUNT
            </span>

            <h2>My Profile</h2>

            <p>
              Keep your contact information up to date.
            </p>

            <form onSubmit={handleProfileSave}>

              <label>Full Name</label>

              <input
                type="text"
                value={profileData.full_name}
                onChange={event =>
                  setProfileData({
                    ...profileData,
                    full_name: event.target.value
                  })
                }
                placeholder="Enter your full name"
                required
              />

              <label>University</label>

              <input
                type="text"
                value={profileData.university}
                onChange={event =>
                  setProfileData({
                    ...profileData,
                    university: event.target.value
                  })
                }
                placeholder="Enter your university"
              />

              <label>WhatsApp Number</label>

              <input
                type="tel"
                value={profileData.whatsapp}
                onChange={event =>
                  setProfileData({
                    ...profileData,
                    whatsapp: event.target.value
                  })
                }
                placeholder="Enter your WhatsApp number"
              />

              <button
                type="submit"
                className="submit-listing-button"
                disabled={profileLoading}
              >
                {profileLoading ? 'Saving...' : 'Save Profile'}
              </button>

            </form>
          </div>
        </div>
      )}


      {/* Authentication Modal */}
      {showAuth && (
        <Auth
          onClose={() => setShowAuth(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}

    </div>
  );
}

export default App;