import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Auth from './Auth';
import Notifications from './Notifications';
import Messages from './Messages';
import PurchaseHistory from './PurchaseHistory';
import SellerDashboard from './SellerDashboard';
import PurchaseTracking from './PurchaseTracking';

import {
  Search, Plus, MapPin, MessageCircle,
  ArrowUpRight, ShoppingBag, Home,
  Utensils, Laptop, BookOpen, Wrench,
  X, Menu, User, List, Pencil, Trash2,
  ImagePlus, Flag, ShieldCheck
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
  phone: item.whatsapp,
  condition: item.condition || ''
});

const emptyForm = {
  title: '',
  price: '',
  category: 'Books',
  location: 'ABU Samaru',
  image: '',
  description: '',
  phone: '',
  condition: 'New'
};

function App() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [showMyListings, setShowMyListings] = useState(false);
  const [editingListingId, setEditingListingId] = useState(null);

  const [mobileMenu, setMobileMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [editProfile, setEditProfile] = useState(false);

  const [activePage, setActivePage] = useState('home');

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

  // ADMIN USER MANAGEMENT
  const [adminTab, setAdminTab] = useState('reports');
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [userSearch, setUserSearch] = useState('');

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

  // AUTHENTICATION
  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    const getSession = async () => {
      const { data, error } =
        await supabase.auth.getSession();

      if (error) {
        console.error('Session error:', error.message);
      }

      if (mounted) {
        setUser(data?.session?.user || null);
      }
    };

    getSession();

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user || null);
      });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // SUCCESSFUL AUTHENTICATION
  const handleAuthSuccess = (authenticatedUser) => {
    if (authenticatedUser) {
      setUser(authenticatedUser);
    }

    setShowAuth(false);
  };

  // LOGOUT
  const handleLogout = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to log out?'
    );

    if (!confirmed) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert('Could not log out: ' + error.message);
      return;
    }

    setUser(null);
    setProfile(null);
    setIsAdmin(false);
    setShowMyListings(false);
    setShowProfile(false);
    setShowAdmin(false);
    setActivePage('home');

    alert('You have been logged out successfully.');
  };

  // CHECK ADMINISTRATOR STATUS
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

  // FETCH PROFILE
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

  // FETCH ACTIVE LISTINGS
  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);

      try {
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('status', 'active')
          .order('created_at', { ascending: false });

        if (error) throw error;

        setListings((data || []).map(formatListing));

      } catch (error) {
        console.error('Listings loading error:', error);
      } finally {
        setLoading(false);
      }
    };

    if (supabase) {
      fetchListings();
    } else {
      setLoading(false);
    }
  }, []);

  // FILTER MARKETPLACE LISTINGS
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

  // SELLER'S OWN ACTIVE LISTINGS
  const myListings = listings.filter(
    item => item.sellerId === user?.id
  );

  // FILTER REGISTERED USERS
  const filteredUsers = users.filter(person => {
    const term = userSearch.trim().toLowerCase();

    if (!term) return true;

    return [
      person.full_name,
      person.university,
      person.whatsapp
    ].some(value =>
      String(value || '').toLowerCase().includes(term)
    );
  });

  // NAVIGATE TO APPLICATION PAGES
  const openPage = (page) => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setShowProfile(false);
    setShowMyListings(false);
    setMobileMenu(false);
    setActivePage(page);
  };

  // SELECT LISTING IMAGE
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

    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // RESET LISTING FORM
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

  // OPEN NEW LISTING FORM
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

  // EDIT LISTING
  const handleEditListing = (item) => {
    setForm({
      title: item.title || '',
      price: String(item.price || ''),
      category: item.category || 'Books',
      location: item.location || 'ABU Samaru',
      image: item.image === fallbackImage ? '' : item.image,
      description: item.description || '',
      phone: item.phone || '',
      condition: item.condition || 'New'
    });

    setImageFile(null);

    setImagePreview(
      item.image === fallbackImage ? '' : item.image
    );

    setEditingListingId(item.id);
    setShowMyListings(false);
    setShowForm(true);
  };

  // UPLOAD IMAGE TO SUPABASE STORAGE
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
  };

  // PUBLISH OR UPDATE LISTING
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
        condition: form.condition,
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

  // DELETE OWN LISTING
  const handleDeleteListing = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"?`
    );

    if (!confirmed) return;

    try {
      const { error } = await supabase
        .from('listings')
        .delete()
        .eq('id', item.id)
        .eq('seller_id', user.id);

      if (error) throw error;

      setListings(prev =>
        prev.filter(listing => listing.id !== item.id)
      );

      alert('Listing deleted successfully.');

    } catch (error) {
      console.error('Delete listing error:', error);
      alert('Could not delete listing: ' + error.message);
    }
  };

  // OPEN REPORT FORM
  const openReportForm = (item) => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    if (item.sellerId === user.id) {
      alert('You cannot report your own listing.');
      return;
    }

    setReportingListing(item);
    setReportReason('Scam or fraud');
    setReportDetails('');
    setShowReport(true);
  };

  // SUBMIT LISTING REPORT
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
          details: reportDetails.trim()
        });

      if (error) throw error;

      alert('Your report has been submitted for review.');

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

  // FETCH REPORTS FOR ADMINISTRATOR
  const fetchReports = async () => {
    setLoadingReports(true);

    try {
      const { data: reportRows, error } = await supabase
        .from('listing_reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const listingIds = [
        ...new Set(
          (reportRows || []).map(report => report.listing_id)
        )
      ];

      let listingMap = {};

      if (listingIds.length > 0) {
        const { data: listingRows, error: listingError } =
          await supabase
            .from('listings')
            .select('id, title, seller_id, status')
            .in('id', listingIds);

        if (listingError) throw listingError;

        listingMap = Object.fromEntries(
          (listingRows || []).map(listing => [
            listing.id,
            listing
          ])
        );
      }

      setReports(
        (reportRows || []).map(report => ({
          ...report,
          listing: listingMap[report.listing_id] || null
        }))
      );

    } catch (error) {
      console.error('Fetch reports error:', error);
      alert('Could not load reports: ' + error.message);
    } finally {
      setLoadingReports(false);
    }
  };

  // FETCH REGISTERED USERS
  const fetchUsers = async () => {
    if (!isAdmin) return;

    setLoadingUsers(true);

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, university, whatsapp, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setUsers(data || []);

    } catch (error) {
      console.error('Fetch users error:', error);
      alert('Could not load users: ' + error.message);
    } finally {
      setLoadingUsers(false);
    }
  };

  // OPEN ADMIN DASHBOARD
  const openAdminDashboard = async () => {
    if (!isAdmin) {
      alert('You do not have administrator access.');
      return;
    }

    setAdminTab('reports');
    setShowAdmin(true);

    await fetchReports();
  };

  // UPDATE REPORT STATUS
  const updateReportStatus = async (reportId, status) => {
    setAdminActionLoading(reportId);

    try {
      const { error } = await supabase
        .from('listing_reports')
        .update({ status })
        .eq('id', reportId);

      if (error) throw error;

      setReports(prev =>
        prev.map(report =>
          report.id === reportId
            ? { ...report, status }
            : report
        )
      );

      alert('Report status updated.');

    } catch (error) {
      console.error('Update report error:', error);
      alert('Could not update report: ' + error.message);
    } finally {
      setAdminActionLoading(null);
    }
  };

  // REMOVE REPORTED LISTING
  const removeReportedListing = async (report) => {
    const listingId = report.listing_id;

    const confirmed = window.confirm(
      'Are you sure you want to remove this listing?'
    );

    if (!confirmed) return;

    setAdminActionLoading(report.id);

    try {
      const { data: listingData, error: fetchError } =
        await supabase
          .from('listings')
          .select('*')
          .eq('id', listingId)
          .single();

      if (fetchError) throw fetchError;      const { error: listingError } = await supabase
        .from('listings')
        .update({ status: 'removed' })
        .eq('id', listingId);

      if (listingError) throw listingError;

      const { error: reportError } = await supabase
        .from('listing_reports')
        .update({ status: 'action_taken' })
        .eq('id', report.id);

      if (reportError) throw reportError;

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
          'Notification could not be created:',
          notificationError.message
        );
      }

      setListings(prev =>
        prev.filter(item => item.id !== listingId)
      );

      setReports(prev =>
        prev.map(item =>
          item.id === report.id
            ? { ...item, status: 'action_taken' }
            : item
        )
      );

      alert('Listing removed successfully.');

    } catch (error) {
      console.error('Remove listing error:', error);
      alert('Could not remove listing: ' + error.message);
    } finally {
      setAdminActionLoading(null);
    }
  };

  // OPEN PROFILE EDITOR
  const openProfileEditor = () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    setProfileForm({
      full_name:
        profile?.full_name ||
        user.user_metadata?.full_name ||
        '',
      university: profile?.university || '',
      whatsapp: profile?.whatsapp || ''
    });

    setEditProfile(true);
    setShowProfile(true);
  };

  // SAVE PROFILE
  const handleProfileSave = async (e) => {
    e.preventDefault();

    if (!user) return;

    setSavingProfile(true);

    try {
      const profileData = {
        id: user.id,
        full_name: profileForm.full_name.trim(),
        university: profileForm.university.trim(),
        whatsapp: profileForm.whatsapp.trim()
      };

      const { data, error } = await supabase
        .from('profiles')
        .upsert(profileData)
        .select()
        .single();

      if (error) throw error;

      setProfile(data);
      setEditProfile(false);

      alert('Your profile has been updated.');

    } catch (error) {
      console.error('Profile save error:', error);
      alert('Could not save profile: ' + error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  // FORMAT PRICES
  const formatPrice = (price) =>
    '₦' + Number(price || 0).toLocaleString('en-NG');

  // STANDALONE APPLICATION PAGES
  if (activePage === 'messages') {
    return (
      <Messages
        onClose={() => setActivePage('home')}
      />
    );
  }

  if (activePage === 'purchase-history') {
    return (
      <PurchaseHistory
        onBack={() => setActivePage('home')}
      />
    );
  }

  if (activePage === 'seller-dashboard') {
    return (
      <SellerDashboard
        onBack={() => setActivePage('home')}
        onOpenMessages={() => setActivePage('messages')}
      />
    );
  }

  if (activePage === 'purchase-tracking') {
    return (
      <PurchaseTracking
        onBack={() => setActivePage('home')}
      />
    );
  }

  return (
    <div className="app">

      {/* NAVIGATION */}
      <header className="navbar">

        <div className="nav-container">

          <button
            className="logo"
            onClick={() => setActivePage('home')}
          >
            Campus<span>Plug</span>
          </button>

          <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>

            <button onClick={() => {
              setActivePage('home');
              setMobileMenu(false);
            }}>
              Home
            </button>

            <button onClick={() => {
              setMobileMenu(false);

              if (!user) {
                setShowAuth(true);
              } else {
                setShowMyListings(true);
              }
            }}>
              My Listings
            </button>

            <button onClick={() => openPage('messages')}>
              Messages
            </button>

            <button onClick={() => openPage('purchase-history')}>
              Purchase History
            </button>

            <button onClick={() => openPage('seller-dashboard')}>
              Seller Dashboard
            </button>

          </nav>

          <div className="nav-actions">

            {user && (
              <Notifications user={user} />
            )}

            {user ? (
              <>

                <button
                  className="profile-button"
                  onClick={() => setShowProfile(true)}
                >
                  <User size={18} />
                  <span>Profile</span>
                </button>

                <button
                  className="secondary-button logout-button"
                  onClick={handleLogout}
                >
                  Logout
                </button>

              </>
            ) : (

              <button
                className="primary-button"
                onClick={() => setShowAuth(true)}
              >
                Sign In
              </button>

            )}

            <button
              className="mobile-menu-button"
              onClick={() => setMobileMenu(!mobileMenu)}
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>

          </div>

        </div>

      </header>

      {/* HERO SECTION */}
      <section className="hero">

        <div className="hero-content">

          <span className="eyebrow">
            YOUR CAMPUS MARKETPLACE
          </span>

          <h1>
            Buy, Sell & Connect
            <br />
            <span>Within Your Campus.</span>
          </h1>

          <p>
            Discover products, find services and connect
            with fellow students around ABU Samaru.
          </p>

          <div className="hero-actions">

            <button
              className="primary-button"
              onClick={() => {
                document.getElementById('marketplace')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Explore Marketplace
              <ArrowUpRight size={18} />
            </button>

            <button
              className="secondary-button"
              onClick={openNewListing}
            >
              <Plus size={18} />
              Sell an Item
            </button>

          </div>

          <div className="hero-note">
            <MapPin size={16} />
            <span>Built for the campus community</span>
          </div>

        </div>

        <div className="hero-visual">

          <div className="hero-card">
            <ShoppingBag size={45} />
            <h3>CampusPlug</h3>
            <p>Your campus. Your marketplace.</p>
          </div>

        </div>

      </section>

      {/* MARKETPLACE */}
      <section className="marketplace-section" id="marketplace">

        <div className="section-heading">

          <div>
            <span className="eyebrow">
              DISCOVER SOMETHING NEW
            </span>

            <h2>Explore Marketplace</h2>

            <p>
              Find what you need from fellow students.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={openNewListing}
          >
            <Plus size={18} />
            Post an Item
          </button>

        </div>

        {/* SEARCH */}
        <div className="marketplace-search">

          <Search size={20} />

          <input
            type="search"
            placeholder="Search products, categories or locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button onClick={() => setSearch('')}>
              <X size={18} />
            </button>
          )}

        </div>

        {/* CATEGORIES */}
        <div className="category-list">

          {categories.map(category => {
            const Icon = category.icon;

            return (
              <button
                key={category.name}
                className={
                  activeCategory === category.name
                    ? 'category-button active'
                    : 'category-button'
                }
                onClick={() => setActiveCategory(category.name)}
              >
                <Icon size={18} />
                {category.name}
              </button>
            );
          })}

        </div>

        {/* LISTINGS */}
        {loading ? (

          <div className="loading-state">
            <p>Loading marketplace...</p>
          </div>

        ) : filteredListings.length === 0 ? (

          <div className="empty-state">

            <ShoppingBag size={40} />

            <h3>No listings found</h3>

            <p>
              {search
                ? 'Try another search term or category.'
                : 'There are no active listings here yet.'}
            </p>

            <button
              className="primary-button"
              onClick={openNewListing}
            >
              <Plus size={18} />
              Create the First Listing
            </button>

          </div>

        ) : (

          <div className="listings-grid">

            {filteredListings.map(item => (

              <article
                className="listing-card"
                key={item.id}
              >

                <div className="listing-image-container">

                  <img
                    src={item.image}
                    alt={item.title}
                    className="listing-image"
                    onError={(e) => {
                      e.currentTarget.src = fallbackImage;
                    }}
                  />

                  <span className="listing-category">
                    {item.category}
                  </span>

                  {user && item.sellerId !== user.id && (
                    <button
                      className="report-button"
                      title="Report listing"
                      onClick={() => openReportForm(item)}
                    >
                      <Flag size={16} />
                    </button>
                  )}

                </div>

                <div className="listing-card-content">

                  <div className="listing-card-heading">

                    <h3>{item.title}</h3>

                    <strong>
                      {formatPrice(item.price)}
                    </strong>

                  </div>

                  <p className="listing-description">
                    {item.description || 'No description provided.'}
                  </p>

                  <div className="listing-location">
                    <MapPin size={15} />
                    <span>{item.location}</span>
                  </div>

                  <div className="listing-condition">
                    {item.condition && (
                      <span>{item.condition}</span>
                    )}
                  </div>

                  <div className="listing-card-footer">

                    <span className="seller-name">
                      {item.seller}
                    </span>

                    {item.sellerId === user?.id ? (

                      <span className="seller-own-label">
                        Your Listing
                      </span>

                    ) : (

                      <a
                        className="contact-seller-button"
                        href={`https://wa.me/234${(item.phone || '')
                          .replace(/\D/g, '')
                          .replace(/^234/, '')
                          .replace(/^0/, '')}?text=${encodeURIComponent(
                            `Hello, I saw your "${item.title}" listing on CampusPlug. Is it still available?`
                          )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle size={16} />
                        Contact Seller
                      </a>

                    )}

                  </div>

                </div>

              </article>

            ))}

          </div>

        )}

      </section>

      {/* SELLER PROMOTION */}
      <section className="sell-banner">

        <div className="sell-banner-content">

          <span className="eyebrow">
            HAVE SOMETHING TO SELL?
          </span>

          <h2>
            Turn Your Unused Items
            <br />
            Into Someone's Next Favourite.
          </h2>

          <p>
            List your products and connect directly
            with interested students.
          </p>

          <button
            className="primary-button"
            onClick={openNewListing}
          >
            Start Selling
            <ArrowUpRight size={18} />
          </button>

        </div>

        <div className="sell-banner-icon">
          <ShoppingBag size={75} />
        </div>

      </section>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-content">

          <div className="footer-brand">

            <h2>
              Campus<span>Plug</span>
            </h2>

            <p>
              Connecting students. Simplifying campus life.
            </p>

          </div>

          <div className="footer-links">

            <h3>Explore</h3>

            <button onClick={() => setActivePage('home')}>
              Marketplace
            </button>

            <button onClick={openNewListing}>
              Sell an Item
            </button>

            <button onClick={() => openPage('messages')}>
              Messages
            </button>

          </div>

          <div className="footer-links">

            <h3>Information</h3>

            <button onClick={() => openPage('about')}>
              About Us
            </button>

            <button onClick={() => openPage('help')}>
              Help Centre
            </button>

            <button onClick={() => openPage('contact')}>
              Contact Us
            </button>

            <button onClick={() => openPage('terms')}>
              Terms & Conditions
            </button>

            <button onClick={() => openPage('privacy')}>
              Privacy Policy
            </button>

          </div>

        </div>

        <div className="footer-bottom">

          <p>
            © {new Date().getFullYear()} CampusPlug.
            All rights reserved.
          </p>

          <p>
            Built for students, by students.
          </p>

        </div>

      </footer>      {/* CREATE / EDIT LISTING MODAL */}
      {showForm && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={resetListingForm}
            >
              <X />
            </button>

            <span className="eyebrow">
              CAMPUSPLUG MARKETPLACE
            </span>

            <h2>
              {editingListingId ? 'Edit Listing' : 'Create a Listing'}
            </h2>

            <form onSubmit={handleSubmit}>

              <label>Product Name</label>
              <input
                type="text"
                required
                maxLength={100}
                placeholder="e.g. Scientific Calculator"
                value={form.title}
                onChange={(e) =>
                  setForm({ ...form, title: e.target.value })
                }
              />

              <label>Price (₦)</label>
              <input
                type="number"
                required
                min="1"
                placeholder="e.g. 5000"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value })
                }
              >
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

              <label>Condition</label>
              <select
                value={form.condition}
                onChange={(e) =>
                  setForm({ ...form, condition: e.target.value })
                }
              >
                <option value="New">New</option>
                <option value="Used">Used</option>
                <option value="Fairly Used">Fairly Used</option>
              </select>

              <label>Location</label>
              <input
                type="text"
                required
                placeholder="e.g. ABU Samaru"
                value={form.location}
                onChange={(e) =>
                  setForm({ ...form, location: e.target.value })
                }
              />

              <label>WhatsApp Number</label>
              <input
                type="tel"
                required
                placeholder="e.g. 08012345678"
                value={form.phone}
                onChange={(e) =>
                  setForm({ ...form, phone: e.target.value })
                }
              />

              <label>Description</label>
              <textarea
                required
                rows="4"
                maxLength={1000}
                placeholder="Describe your item..."
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />

              <label>Product Image</label>

              <div className="image-upload">

                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Listing preview"
                  />
                ) : (
                  <div className="image-upload-placeholder">
                    <ImagePlus size={30} />
                    <span>
                      Upload an image (maximum 5MB)
                    </span>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                />

              </div>

              <button
                type="submit"
                className="primary-button"
                disabled={savingListing}
              >
                {savingListing
                  ? 'Saving...'
                  : editingListingId
                    ? 'Update Listing'
                    : 'Publish Listing'}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* MY LISTINGS MODAL */}
      {showMyListings && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={() => setShowMyListings(false)}
            >
              <X />
            </button>

            <span className="eyebrow">
              YOUR MARKETPLACE ACTIVITY
            </span>

            <h2>My Listings</h2>

            {myListings.length === 0 ? (

              <div className="empty-state">
                <ShoppingBag size={35} />

                <h3>No active listings</h3>

                <p>
                  Your active listings will appear here.
                </p>

                <button
                  className="primary-button"
                  onClick={() => {
                    setShowMyListings(false);
                    openNewListing();
                  }}
                >
                  <Plus size={17} />
                  Create Listing
                </button>
              </div>

            ) : (

              <div className="my-listings-list">

                {myListings.map(item => (
                  <div
                    className="my-listing-item"
                    key={item.id}
                  >

                    <img
                      src={item.image}
                      alt={item.title}
                    />

                    <div className="my-listing-info">
                      <h3>{item.title}</h3>

                      <strong>
                        {formatPrice(item.price)}
                      </strong>

                      <span>{item.location}</span>
                    </div>

                    <div className="my-listing-actions">

                      <button
                        onClick={() => handleEditListing(item)}
                        title="Edit listing"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        onClick={() => handleDeleteListing(item)}
                        title="Delete listing"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </div>
                ))}

              </div>
            )}

          </div>
        </div>
      )}

      {/* REPORT LISTING MODAL */}
      {showReport && reportingListing && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={() => setShowReport(false)}
            >
              <X />
            </button>

            <span className="eyebrow">
              CAMPUSPLUG SAFETY
            </span>

            <h2>Report Listing</h2>

            <p>
              Reporting: {reportingListing.title}
            </p>

            <form onSubmit={handleReportSubmit}>

              <label>Reason for Report</label>

              <select
                value={reportReason}
                onChange={(e) =>
                  setReportReason(e.target.value)
                }
              >
                {reportReasons.map(reason => (
                  <option
                    key={reason}
                    value={reason}
                  >
                    {reason}
                  </option>
                ))}
              </select>

              <label>Additional Details</label>

              <textarea
                rows="4"
                maxLength={1000}
                placeholder="Tell us more about the issue..."
                value={reportDetails}
                onChange={(e) =>
                  setReportDetails(e.target.value)
                }
              />

              <button
                type="submit"
                className="primary-button"
                disabled={submittingReport}
              >
                {submittingReport
                  ? 'Submitting...'
                  : 'Submit Report'}
              </button>

            </form>
          </div>
        </div>
      )}      {/* ADMIN DASHBOARD */}
      {showAdmin && (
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
              Manage marketplace reports and registered users.
            </p>

            {/* ADMIN TABS */}
            <div className="admin-tabs">

              <button
                className={
                  adminTab === 'reports'
                    ? 'primary-button'
                    : 'secondary-button'
                }
                onClick={() => {
                  setAdminTab('reports');
                  fetchReports();
                }}
              >
                Reports ({reports.length})
              </button>

              <button
                className={
                  adminTab === 'users'
                    ? 'primary-button'
                    : 'secondary-button'
                }
                onClick={() => {
                  setAdminTab('users');
                  fetchUsers();
                }}
              >
                Manage Users ({users.length})
              </button>

            </div>

            {/* REPORTS TAB */}
            {adminTab === 'reports' && (
              <div>

                <button
                  className="secondary-button"
                  onClick={fetchReports}
                  disabled={loadingReports}
                >
                  {loadingReports
                    ? 'Refreshing...'
                    : 'Refresh Reports'}
                </button>

                {loadingReports ? (

                  <p>Loading reports...</p>

                ) : reports.length === 0 ? (

                  <div className="empty-state">
                    <ShieldCheck size={35} />

                    <h3>No reports found</h3>

                    <p>
                      There are currently no reports to review.
                    </p>
                  </div>

                ) : (

                  <div className="admin-reports-list">

                    {reports.map(report => (
                      <div
                        className="admin-report-item"
                        key={report.id}
                      >

                        <h3>
                          {report.listing?.title ||
                            'Listing unavailable'}
                        </h3>

                        <p>
                          <strong>Reason:</strong>{' '}
                          {report.reason}
                        </p>

                        <p>
                          <strong>Details:</strong>{' '}
                          {report.details || 'No additional details'}
                        </p>

                        <p>
                          <strong>Status:</strong>{' '}
                          {report.status || 'Pending'}
                        </p>

                        <div className="admin-report-actions">

                          {report.status !== 'resolved' && (
                            <button
                              className="secondary-button"
                              disabled={
                                adminActionLoading === report.id
                              }
                              onClick={() =>
                                updateReportStatus(
                                  report.id,
                                  'resolved'
                                )
                              }
                            >
                              Resolve
                            </button>
                          )}

                          {report.status !== 'action_taken' && (
                            <button
                              className="primary-button"
                              disabled={
                                adminActionLoading === report.id ||
                                !report.listing
                              }
                              onClick={() =>
                                removeReportedListing(report)
                              }
                            >
                              Remove Listing
                            </button>
                          )}

                        </div>
                      </div>
                    ))}

                  </div>
                )}

              </div>
            )}

            {/* USER MANAGEMENT TAB */}
            {adminTab === 'users' && (
              <div className="admin-users-section">

                <h3>
                  Registered Users ({users.length})
                </h3>

                <p>
                  View and monitor CampusPlug accounts.
                </p>

                {/* SEARCH USERS */}
                <div className="marketplace-search">

                  <Search size={20} />

                  <input
                    type="search"
                    placeholder="Search name, university or WhatsApp..."
                    value={userSearch}
                    onChange={(e) =>
                      setUserSearch(e.target.value)
                    }
                  />

                  {userSearch && (
                    <button
                      onClick={() => setUserSearch('')}
                    >
                      <X size={18} />
                    </button>
                  )}

                </div>

                {/* REFRESH USERS */}
                <button
                  className="secondary-button"
                  onClick={fetchUsers}
                  disabled={loadingUsers}
                >
                  {loadingUsers
                    ? 'Loading Users...'
                    : 'Refresh Users'}
                </button>

                {loadingUsers ? (

                  <p>Loading registered users...</p>

                ) : users.length === 0 ? (

                  <div className="empty-state">
                    <User size={35} />

                    <h3>No users found</h3>

                    <p>
                      No registered profiles are currently available.
                    </p>
                  </div>

                ) : filteredUsers.length === 0 ? (

                  <div className="empty-state">
                    <Search size={35} />

                    <h3>No matching users</h3>

                    <p>
                      Try searching with another name or detail.
                    </p>
                  </div>

                ) : (

                  <div className="admin-reports-list">

                    {filteredUsers.map(person => (
                      <div
                        className="admin-report-item"
                        key={person.id}
                      >

                        <h3>
                          <User size={18} />
                          {' '}
                          {person.full_name || 'Unnamed User'}
                        </h3>

                        <p>
                          <strong>University:</strong>{' '}
                          {person.university || 'Not provided'}
                        </p>

                        <p>
                          <strong>WhatsApp:</strong>{' '}
                          {person.whatsapp || 'Not provided'}
                        </p>

                        <p>
                          <strong>Registered:</strong>{' '}
                          {person.created_at
                            ? new Date(
                                person.created_at
                              ).toLocaleDateString('en-NG', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric'
                              })
                            : 'Date unavailable'}
                        </p>

                      </div>
                    ))}

                  </div>
                )}

              </div>
            )}

          </div>
        </div>
      )}

      {/* PROFILE MODAL */}
      {showProfile && (
        <div className="modal-overlay">

          <div className="listing-modal profile-modal">

            <button
              className="close-modal"
              onClick={() => {
                setShowProfile(false);
                setEditProfile(false);
              }}
            >
              <X />
            </button>

            {!editProfile ? (
              <>

                <span className="eyebrow">
                  YOUR ACCOUNT
                </span>

                <h2>My Profile</h2>

                <div className="profile-details">

                  <div>
                    <strong>Email</strong>
                    <p>{user?.email || 'Not available'}</p>
                  </div>

                  <div>
                    <strong>Full Name</strong>
                    <p>
                      {profile?.full_name || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <strong>University</strong>
                    <p>
                      {profile?.university || 'Not provided'}
                    </p>
                  </div>

                  <div>
                    <strong>WhatsApp</strong>
                    <p>
                      {profile?.whatsapp || 'Not provided'}
                    </p>
                  </div>

                </div>

                <button
                  className="primary-button"
                  onClick={openProfileEditor}
                >
                  <Pencil size={17} />
                  Edit Profile
                </button>

                <button
                  className="secondary-button"
                  onClick={() => {
                    setShowProfile(false);
                    setShowMyListings(true);
                  }}
                >
                  <List size={17} />
                  My Listings
                </button>

                <button
                  className="secondary-button"
                  onClick={() => openPage('messages')}
                >
                  <MessageCircle size={17} />
                  Messages
                </button>

                <button
                  className="secondary-button"
                  onClick={() => openPage('purchase-history')}
                >
                  <ShoppingBag size={17} />
                  Purchase History
                </button>

                <button
                  className="secondary-button"
                  onClick={() => openPage('purchase-tracking')}
                >
                  <ShieldCheck size={17} />
                  Mark a Purchase
                </button>

                <button
                  className="secondary-button"
                  onClick={() => openPage('seller-dashboard')}
                >
                  <List size={17} />
                  Seller Dashboard
                </button>

                {isAdmin && (
                  <button
                    className="secondary-button"
                    onClick={() => {
                      setShowProfile(false);
                      openAdminDashboard();
                    }}
                  >
                    <ShieldCheck size={17} />
                    Admin Dashboard
                  </button>
                )}

              </>
            ) : (
              <>

                <span className="eyebrow">
                  ACCOUNT SETTINGS
                </span>

                <h2>Edit Profile</h2>

                <form onSubmit={handleProfileSave}>

                  <label>Full Name</label>

                  <input
                    type="text"
                    required
                    value={profileForm.full_name}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        full_name: e.target.value
                      })
                    }
                  />

                  <label>University</label>

                  <input
                    type="text"
                    value={profileForm.university}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        university: e.target.value
                      })
                    }
                  />

                  <label>WhatsApp Number</label>

                  <input
                    type="tel"
                    value={profileForm.whatsapp}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        whatsapp: e.target.value
                      })
                    }
                  />

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={savingProfile}
                  >
                    {savingProfile
                      ? 'Saving...'
                      : 'Save Changes'}
                  </button>

                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => setEditProfile(false)}
                  >
                    Cancel
                  </button>

                </form>

              </>
            )}

          </div>
        </div>
      )}

      {/* AUTHENTICATION MODAL */}
      {showAuth && (
        <div className="modal-overlay">

          <div className="listing-modal auth-modal">

            <button
              className="close-modal"
              onClick={() => setShowAuth(false)}
            >
              <X />
            </button>

            <Auth
              onAuthSuccess={handleAuthSuccess}
            />

          </div>
        </div>
      )}

    </div>
  );
}

export default App;