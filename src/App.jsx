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

  // Main application page navigation
  const [activePage, setActivePage] = useState('home');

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

  // Handle successful authentication
  const handleAuthSuccess = (authenticatedUser) => {
    if (authenticatedUser) {
      setUser(authenticatedUser);
    }

    setShowAuth(false);
  };

  // Logout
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

  // Seller's own active listings
  const myListings = listings.filter(
    item => item.sellerId === user?.id
  );

  // Navigate to application pages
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

    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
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
  };

  // Publish or update listing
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

  // Delete own listing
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

  // Open report form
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

  // Fetch reports for administrator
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

  // Open admin dashboard
  const openAdminDashboard = async () => {
    if (!isAdmin) {
      alert('You do not have administrator access.');
      return;
    }

    setShowAdmin(true);
    await fetchReports();
  };

  // Update report status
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

  // Remove reported listing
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

      if (fetchError) throw fetchError;

      const { error: listingError } = await supabase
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

  // Open profile editor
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

  // Save profile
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

  // Format prices
  const formatPrice = (price) =>
    '₦' + Number(price || 0).toLocaleString('en-NG');

  // Render standalone application pages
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
  }  return (
    <div className="app">

      {/* NAVIGATION */}
      <nav className="navbar">
        <div className="nav-container">

          <a
            href="#"
            className="logo"
            onClick={(e) => {
              e.preventDefault();
              setActivePage('home');
            }}
          >
            <span className="logo-icon">
              <ShoppingBag size={22} />
            </span>

            <span>
              Campus<span>Plug</span>
            </span>
          </a>

          <div className={`nav-links ${mobileMenu ? 'active' : ''}`}>

            <button
              className="nav-link"
              onClick={() => {
                setActivePage('home');
                setMobileMenu(false);
              }}
            >
              <Home size={17} />
              Home
            </button>

            <button
              className="nav-link"
              onClick={() => {
                setActivePage('home');
                setMobileMenu(false);
                document.getElementById('marketplace')?.scrollIntoView({
                  behavior: 'smooth'
                });
              }}
            >
              <ShoppingBag size={17} />
              Marketplace
            </button>

            <button
              className="nav-link"
              onClick={() => {
                setMobileMenu(false);
                openNewListing();
              }}
            >
              <Plus size={17} />
              Sell an Item
            </button>

          </div>

          <div className="nav-actions">

            {user && (
              <Notifications />
            )}

            {user ? (
              <>
                <button
                  className="profile-button"
                  onClick={() => {
                    setShowProfile(true);
                    setEditProfile(false);
                  }}
                >
                  <User size={17} />
                  My Account
                </button>

                <button
                  className="logout-button"
                  onClick={handleLogout}
                >
                  Log out
                </button>
              </>
            ) : (
              <button
                className="profile-button"
                onClick={() => setShowAuth(true)}
              >
                <User size={17} />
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
      </nav>


      {/* HERO SECTION */}
      <section className="hero">
        <div className="hero-content">

          <span className="eyebrow">
            THE STUDENT MARKETPLACE
          </span>

          <h1>
            Buy, Sell & Connect
            <br />
            <span>On Campus.</span>
          </h1>

          <p>
            Your campus marketplace for discovering products,
            finding services and connecting with fellow students.
          </p>

          <div className="hero-actions">

            <button
              className="primary-button"
              onClick={() => {
                document.getElementById('marketplace')?.scrollIntoView({
                  behavior: 'smooth'
                });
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
              Start Selling
            </button>

          </div>

          <div className="hero-trust">
            <ShieldCheck size={17} />
            <span>Built for the campus community</span>
          </div>

        </div>
      </section>


      {/* MARKETPLACE */}
      <section className="marketplace-section" id="marketplace">

        <div className="section-heading">

          <div>
            <span className="eyebrow">
              DISCOVER
            </span>

            <h2>Explore the Marketplace</h2>

            <p>
              Find what you need from fellow students.
            </p>
          </div>

          <button
            className="primary-button"
            onClick={openNewListing}
          >
            <Plus size={18} />
            Post a Listing
          </button>

        </div>


        {/* SEARCH */}
        <div className="search-container">

          <Search size={20} />

          <input
            type="text"
            placeholder="Search products, categories or locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={18} />
            </button>
          )}

        </div>


        {/* CATEGORY FILTERS */}
        <div className="category-list">

          {categories.map(category => {
            const Icon = category.icon;

            return (
              <button
                key={category.name}
                className={`category-button ${
                  activeCategory === category.name ? 'active' : ''
                }`}
                onClick={() => setActiveCategory(category.name)}
              >
                <Icon size={18} />
                {category.name}
              </button>
            );
          })}

        </div>


        {/* LISTINGS */}
        <div className="listings-grid">

          {loading ? (
            <div className="empty-state">
              <p>Loading marketplace...</p>
            </div>
          ) : filteredListings.length === 0 ? (
            <div className="empty-state">

              <ShoppingBag size={42} />

              <h3>No listings found</h3>

              <p>
                Try another search or category.
              </p>

              <button
                className="secondary-button"
                onClick={() => {
                  setSearch('');
                  setActiveCategory('All');
                }}
              >
                Clear Filters
              </button>

            </div>
          ) : (
            filteredListings.map(item => (

              <article
                className="listing-card"
                key={item.id}
              >

                <div className="listing-image">

                  <img
                    src={item.image}
                    alt={item.title}
                    onError={(e) => {
                      e.currentTarget.src = fallbackImage;
                    }}
                  />

                  <span className="listing-category">
                    {item.category}
                  </span>

                </div>


                <div className="listing-content">

                  <h3>{item.title}</h3>

                  <div className="listing-price">
                    {formatPrice(item.price)}
                  </div>

                  <div className="listing-location">
                    <MapPin size={15} />
                    {item.location}
                  </div>

                  <p className="listing-description">
                    {item.description || 'No description provided.'}
                  </p>

                  <div className="listing-actions">

                    {item.phone ? (
                      <a
                        className="contact-button"
                        href={`https://wa.me/${item.phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <MessageCircle size={17} />
                        Contact Seller
                      </a>
                    ) : (
                      <button
                        className="contact-button"
                        onClick={() => {
                          alert('Seller has not provided a WhatsApp number.');
                        }}
                      >
                        <MessageCircle size={17} />
                        Contact Seller
                      </button>
                    )}

                    <button
                      className="report-button"
                      title="Report listing"
                      onClick={() => openReportForm(item)}
                    >
                      <Flag size={17} />
                    </button>

                  </div>

                </div>

              </article>

            ))
          )}

        </div>

      </section>


      {/* SELLER PROMOTION */}
      <section className="sell-banner">

        <div className="sell-banner-content">

          <span className="eyebrow">
            YOUR CAMPUS. YOUR OPPORTUNITY.
          </span>

          <h2>
            Have something to sell?
          </h2>

          <p>
            Reach students around you. Create a listing and
            connect directly with potential buyers.
          </p>

          <button
            className="primary-button"
            onClick={openNewListing}
          >
            Start Selling
            <ArrowUpRight size={18} />
          </button>

        </div>

      </section>


      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-content">

          <div className="footer-brand">

            <a
              href="#"
              className="logo"
              onClick={(e) => {
                e.preventDefault();
                setActivePage('home');
              }}
            >
              <span className="logo-icon">
                <ShoppingBag size={22} />
              </span>

              <span>
                Campus<span>Plug</span>
              </span>
            </a>

            <p>
              Connecting campus communities through
              buying, selling and student opportunities.
            </p>

          </div>

          <div className="footer-links">

            <h4>Marketplace</h4>

            <button
              onClick={() => {
                document.getElementById('marketplace')?.scrollIntoView({
                  behavior: 'smooth'
                });
              }}
            >
              Browse Listings
            </button>

            <button onClick={openNewListing}>
              Sell an Item
            </button>

            <button onClick={() => openPage('messages')}>
              Messages
            </button>

          </div>

          <div className="footer-links">

            <h4>Account</h4>

            <button onClick={() => openPage('purchase-history')}>
              Purchase History
            </button>

            <button onClick={() => openPage('purchase-tracking')}>
              Mark a Purchase
            </button>

            <button onClick={() => openPage('seller-dashboard')}>
              Seller Dashboard
            </button>

          </div>

          <div className="footer-links">

            <h4>Support</h4>

            <a href="mailto:abdulrahmanshuaib386@gmail.com">
              Email Support
            </a>

            <a
              href="https://wa.me/2349076996769"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Support
            </a>

          </div>

        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} CampusPlug.
            All rights reserved.
          </p>

          <p>
            Connecting students, one listing at a time.
          </p>
        </div>

      </footer>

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
  }      {/* CREATE / EDIT LISTING MODAL */}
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

            <p>
              Provide accurate information about your item.
            </p>

            <form onSubmit={handleSubmit}>

              <label>Product Title</label>

              <input
                type="text"
                required
                maxLength={100}
                placeholder="What are you selling?"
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
                placeholder="Enter price"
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
                onChange={(e) => setReportReason(e.target.value)}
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
                onChange={(e) => setReportDetails(e.target.value)}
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
      )}


      {/* ADMIN DASHBOARD */}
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
              Review reports and manage reported listings.
            </p>

            <button
              className="secondary-button"
              onClick={fetchReports}
              disabled={loadingReports}
            >
              {loadingReports ? 'Refreshing...' : 'Refresh Reports'}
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
                      {report.listing?.title || 'Listing unavailable'}
                    </h3>

                    <p>
                      <strong>Reason:</strong> {report.reason}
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
                          disabled={adminActionLoading === report.id}
                          onClick={() =>
                            updateReportStatus(report.id, 'resolved')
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