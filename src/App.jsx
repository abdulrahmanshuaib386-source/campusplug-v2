import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Auth from './Auth';
import Notifications from './Notifications';
import Messages from './Messages';
import PurchaseHistory from './PurchaseHistory';
import SellerDashboard from './SellerDashboard';
import PurchaseTracking from './PurchaseTracking';

import {
  Search,
  Plus,
  MapPin,
  MessageCircle,
  ArrowUpRight,
  ShoppingBag,
  Home,
  Utensils,
  Laptop,
  BookOpen,
  Wrench,
  X,
  Menu,
  User,
  List,
  Pencil,
  Trash2,
  ImagePlus,
  Flag,
  ShieldCheck,
  GraduationCap,
  Store,
  Compass,
  TrendingUp,
  ArrowRight,
  Sparkles,
  ChevronRight,
  Bell,
  LogOut,
  Filter,
  Clock,
  CheckCircle2,
  Package,
  Users,
  BarChart3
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

  // OPEN NEW LISTING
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

  // UPLOAD IMAGE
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

  // REPORTING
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

  // FETCH ADMIN REPORTS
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

      if (listingIds.length) {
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

    if (!window.confirm(
      'Are you sure you want to remove this listing?'
    )) {
      return;
    }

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

  // PROFILE MANAGEMENT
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

  // FORMAT PRICE
  const formatPrice = (price) =>
    '₦' + Number(price || 0).toLocaleString('en-NG');

  // STANDALONE APPLICATION PAGES
  if (activePage === 'messages') {
    return <Messages onClose={() => setActivePage('home')} />;
  }

  if (activePage === 'purchase-history') {
    return <PurchaseHistory onBack={() => setActivePage('home')} />;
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
    return <PurchaseTracking onBack={() => setActivePage('home')} />;
  }

  return (
    <div className="app">
      {/* NAVIGATION */}
      <header className="navbar">
        <div className="nav-container">

          <button
            className="logo"
            onClick={() => {
              setActivePage('home');
              setMobileMenu(false);
            }}
          >
            Campus<span>Plug</span>
            <small>NG</small>
          </button>

          <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>

            <button onClick={() => {
              setActivePage('home');
              setMobileMenu(false);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}>
              <Home size={17} /> Home
            </button>

            <button onClick={() => {
              setMobileMenu(false);
              document.getElementById('marketplace')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}>
              <Store size={17} /> Marketplace
            </button>

            <button onClick={() => {
              setMobileMenu(false);
              document.getElementById('categories')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}>
              <Compass size={17} /> Categories
            </button>

            <button onClick={() => {
              setMobileMenu(false);
              openNewListing();
            }}>
              <Plus size={17} /> Sell
            </button>

            <button onClick={() => {
              setMobileMenu(false);
              if (!user) setShowAuth(true);
              else setShowMyListings(true);
            }}>
              <List size={17} /> My Listings
            </button>

            <button onClick={() => openPage('seller-dashboard')}>
              <TrendingUp size={17} /> Dashboard
            </button>

          </nav>

          <div className="nav-actions">

            {user && <Notifications user={user} />}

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
                  className="logout-button"
                  onClick={handleLogout}
                  title="Log out"
                >
                  <LogOut size={18} />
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
              aria-label="Toggle navigation"
            >
              {mobileMenu ? <X /> : <Menu />}
            </button>

          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="cp-hero">

        <div className="cp-hero-copy">

          <span className="cp-eyebrow">
            <GraduationCap size={16} />
            THE STUDENT MARKETPLACE
          </span>

          <h1>
            Your campus.
            <br />
            <span>Your marketplace.</span>
          </h1>

          <p>
            Discover great deals, find trusted campus services,
            and connect with students around ABU Samaru.
          </p>

          <div className="cp-hero-actions">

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

          <div className="cp-trust-note">
            <ShieldCheck size={17} />
            Built for students, by students
          </div>

        </div>

        <div
          className="cp-hero-photo"
          role="img"
          aria-label="Students connecting on a university campus"
        >

          <div className="cp-photo-shade" />

          <div className="cp-photo-content">

            <span className="cp-photo-kicker">
              DISCOVER CAMPUS LIFE
            </span>

            <h2>
              Everything you need,
              <br />
              closer to you.
            </h2>

            <p>Shop from your campus community.</p>

            {/* SEARCH BAR ON THE HERO IMAGE */}
            <div className="cp-hero-search">

              <Search size={20} />

              <input
                type="search"
                value={search}
                onChange={e => setSearch(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    document.getElementById('marketplace')
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                placeholder="What are you looking for today?"
                aria-label="Search marketplace"
              />

              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearch('')}
                >
                  <X size={17} />
                </button>
              )}

              <button
                type="button"
                className="cp-search-submit"
                onClick={() => {
                  document.getElementById('marketplace')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                Search
              </button>

            </div>

            <div className="cp-quick-categories">

              <button onClick={() => {
                setActiveCategory('Books');
                document.getElementById('marketplace')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}>
                <BookOpen size={15} /> Books
              </button>

              <button onClick={() => {
                setActiveCategory('Gadgets');
                document.getElementById('marketplace')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}>
                <Laptop size={15} /> Gadgets
              </button>

              <button onClick={() => {
                setActiveCategory('Food');
                document.getElementById('marketplace')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}>
                <Utensils size={15} /> Food
              </button>

              <button onClick={() => {
                setActiveCategory('Services');
                document.getElementById('marketplace')
                  ?.scrollIntoView({ behavior: 'smooth' });
              }}>
                <Wrench size={15} /> Services
              </button>

            </div>
          </div>
        </div>
      </section>

      {/* MARKETPLACE */}
      <section
        className="marketplace-section"
        id="marketplace"
      >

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

        <div className="marketplace-search">

          <Search size={20} />

          <input
            type="search"
            placeholder="Search products, categories or locations..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          {search && (
            <button onClick={() => setSearch('')}>
              <X size={18} />
            </button>
          )}

        </div>

        {/* CATEGORIES */}
        <div className="category-list" id="categories">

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
            <div className="loading-spinner" />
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
                    onError={e => {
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
                    <strong>{formatPrice(item.price)}</strong>
                  </div>

                  <p className="listing-description">
                    {item.description || 'No description provided.'}
                  </p>

                  <div className="listing-location">
                    <MapPin size={15} />
                    <span>{item.location}</span>
                  </div>

                  <div className="listing-condition">
                    {item.condition && <span>{item.condition}</span>}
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
            <h2>Campus<span>Plug</span></h2>
            <p>Connecting students. Simplifying campus life.</p>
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

          <p>Built for students, by students.</p>
        </div>

      </footer>

      {/* CREATE / EDIT LISTING MODAL */}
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
                onChange={e =>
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
                onChange={e =>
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
                onChange={e =>
                  setForm({ ...form, location: e.target.value })
                }
              />

              <label>WhatsApp Number</label>
              <input
                type="tel"
                required
                placeholder="e.g. 08012345678"
                value={form.phone}
                onChange={e =>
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
                onChange={e =>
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
                    <span>Upload an image (maximum 5MB)</span>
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

                <p>Your active listings will appear here.</p>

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

                    <img src={item.image} alt={item.title} />

                    <div className="my-listing-info">
                      <h3>{item.title}</h3>
                      <strong>{formatPrice(item.price)}</strong>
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

            <p>Reporting: {reportingListing.title}</p>

            <form onSubmit={handleReportSubmit}>

              <label>Reason for Report</label>

              <select
                value={reportReason}
                onChange={e => setReportReason(e.target.value)}
              >
                {reportReasons.map(reason => (
                  <option key={reason} value={reason}>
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
                onChange={e => setReportDetails(e.target.value)}
              />

              <button
                type="submit"
                className="primary-button"
                disabled={submittingReport}
              >
                {submittingReport ? 'Submitting...' : 'Submit Report'}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* ADMIN DASHBOARD */}
      {showAdmin && (
        <div className="modal-overlay admin-overlay">

          <div className="listing-modal cp-admin-modal">

            <button
              className="close-modal"
              onClick={() => setShowAdmin(false)}
            >
              <X />
            </button>

            <div className="admin-heading">
              <span className="eyebrow">
                CAMPUSPLUG CONTROL CENTRE
              </span>

              <h2>Administration</h2>

              <p>
                Monitor marketplace activity and manage platform reports.
              </p>
            </div>

            {/* ADMIN OVERVIEW */}
            <div className="cp-admin-stats">

              <div className="cp-admin-stat">
                <span><Users size={16} /> Registered Users</span>
                <strong>{users.length}</strong>
              </div>

              <div className="cp-admin-stat">
                <span><Package size={16} /> Active Listings</span>
                <strong>{listings.length}</strong>
              </div>

              <div className="cp-admin-stat">
                <span><Flag size={16} /> Total Reports</span>
                <strong>{reports.length}</strong>
              </div>

            </div>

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
                <Flag size={16} />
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
                <Users size={16} />
                Manage Users ({users.length})
              </button>

            </div>

            {/* REPORTS TAB */}
            {adminTab === 'reports' && (
              <div className="admin-content">

                <div className="admin-section-heading">
                  <div>
                    <h3>Marketplace Reports</h3>
                    <p>Review and manage reported listings.</p>
                  </div>

                  <button
                    className="secondary-button"
                    onClick={fetchReports}
                    disabled={loadingReports}
                  >
                    {loadingReports ? 'Refreshing...' : 'Refresh'}
                  </button>
                </div>

                {loadingReports ? (
                  <p>Loading reports...</p>
                ) : reports.length === 0 ? (
                  <div className="empty-state">
                    <ShieldCheck size={35} />
                    <h3>No reports found</h3>
                    <p>There are currently no reports to review.</p>
                  </div>
                ) : (
                  <div className="admin-reports-list">

                    {reports.map(report => (
                      <div
                        className="admin-report-item"
                        key={report.id}
                      >

                        <div className="admin-report-top">
                          <h3>
                            {report.listing?.title ||
                              'Listing unavailable'}
                          </h3>

                          <span className={`status-badge ${
                            report.status === 'resolved' ||
                            report.status === 'action_taken'
                              ? 'status-complete'
                              : 'status-pending'
                          }`}>
                            {report.status || 'Pending'}
                          </span>
                        </div>

                        <p>
                          <strong>Reason:</strong> {report.reason}
                        </p>

                        <p>
                          <strong>Details:</strong>{' '}
                          {report.details || 'No additional details'}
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
                              <CheckCircle2 size={16} />
                              Resolve
                            </button>
                          )}

                          {report.status !== 'action_taken' && (
                            <button
                              className="primary-button danger-button"
                              disabled={
                                adminActionLoading === report.id ||
                                !report.listing
                              }
                              onClick={() => removeReportedListing(report)}
                            >
                              <Trash2 size={16} />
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

            {/* USER MANAGEMENT */}
            {adminTab === 'users' && (
              <div className="admin-users-section">

                <div className="admin-section-heading">
                  <div>
                    <h3>Registered Users</h3>
                    <p>View and monitor CampusPlug accounts.</p>
                  </div>

                  <button
                    className="secondary-button"
                    onClick={fetchUsers}
                    disabled={loadingUsers}
                  >
                    {loadingUsers ? 'Loading...' : 'Refresh'}
                  </button>
                </div>

                <div className="marketplace-search">
                  <Search size={20} />

                  <input
                    type="search"
                    placeholder="Search name, university or WhatsApp..."
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                  />

                  {userSearch && (
                    <button onClick={() => setUserSearch('')}>
                      <X size={18} />
                    </button>
                  )}
                </div>

                {loadingUsers ? (
                  <p>Loading registered users...</p>
                ) : users.length === 0 ? (
                  <div className="empty-state">
                    <User size={35} />
                    <h3>No users found</h3>
                    <p>No registered profiles are currently available.</p>
                  </div>
                ) : filteredUsers.length === 0 ? (
                  <div className="empty-state">
                    <Search size={35} />
                    <h3>No matching users</h3>
                    <p>Try searching with another name or detail.</p>
                  </div>
                ) : (
                  <div className="admin-reports-list">

                    {filteredUsers.map(person => (
                      <div
                        className="admin-report-item admin-user-card"
                        key={person.id}
                      >

                        <div className="admin-user-avatar">
                          <User size={20} />
                        </div>

                        <div className="admin-user-info">
                          <h3>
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
                              ? new Date(person.created_at)
                                  .toLocaleDateString('en-NG', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric'
                                  })
                              : 'Date unavailable'}
                          </p>
                        </div>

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

                <span className="eyebrow">YOUR ACCOUNT</span>

                <h2>My Profile</h2>

                <div className="profile-details">

                  <div>
                    <strong>Email</strong>
                    <p>{user?.email || 'Not available'}</p>
                  </div>

                  <div>
                    <strong>Full Name</strong>
                    <p>{profile?.full_name || 'Not provided'}</p>
                  </div>

                  <div>
                    <strong>University</strong>
                    <p>{profile?.university || 'Not provided'}</p>
                  </div>

                  <div>
                    <strong>WhatsApp</strong>
                    <p>{profile?.whatsapp || 'Not provided'}</p>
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
                  <TrendingUp size={17} />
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

                <span className="eyebrow">ACCOUNT SETTINGS</span>

                <h2>Edit Profile</h2>

                <form onSubmit={handleProfileSave}>

                  <label>Full Name</label>
                  <input
                    type="text"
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
                    type="text"
                    value={profileForm.university}
                    onChange={e =>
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
                    onChange={e =>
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
                    {savingProfile ? 'Saving...' : 'Save Changes'}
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

            <Auth onAuthSuccess={handleAuthSuccess} />

          </div>
        </div>
      )}
      <style>{`
        :root {
          --cp-green: #075344;
          --cp-dark: #043d33;
          --cp-mint: #e9f4ef;
          --cp-cream: #f7f8f3;
          --cp-gold: #e5b85c;
          --cp-text: #183b32;
          --cp-muted: #718078;
          --cp-border: #e3ece5;
        }

        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          background: var(--cp-cream);
        }

        button, input, select, textarea {
          font: inherit;
        }

        button {
          cursor: pointer;
        }

        .app {
          min-height: 100vh;
          background: var(--cp-cream);
          color: var(--cp-text);
          font-family: Inter, Arial, sans-serif;
        }

        /* NAVIGATION */

        .navbar {
          position: sticky;
          top: 0;
          z-index: 50;
          background: rgba(255,255,255,.97);
          backdrop-filter: blur(14px);
          border-bottom: 1px solid #e8eee9;
        }

        .nav-container {
          max-width: 1240px;
          min-height: 76px;
          padding: 0 24px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0;
          border: 0;
          background: transparent;
          color: var(--cp-dark);
          font-size: 25px;
          font-weight: 900;
          letter-spacing: -1px;
          white-space: nowrap;
        }

        .logo span,
        .footer-brand h2 span {
          color: #25a77b;
        }

        .logo small {
          margin-left: 5px;
          padding: 3px 5px;
          border-radius: 5px;
          background: var(--cp-mint);
          color: var(--cp-green);
          font-size: 10px;
          letter-spacing: 1px;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .nav-links button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 0;
          border-radius: 999px;
          padding: 10px 11px;
          background: transparent;
          color: #48635a;
          font-size: 13px;
          font-weight: 750;
          transition: .2s ease;
        }

        .nav-links button:hover {
          background: #edf6f1;
          color: var(--cp-green);
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .profile-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 0;
          border-radius: 999px;
          padding: 10px 14px;
          background: #edf6f1;
          color: var(--cp-green);
          font-weight: 800;
        }

        .logout-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border: 1px solid #e2eae4;
          border-radius: 50%;
          background: white;
          color: #526a60;
        }

        .mobile-menu-button {
          display: none;
          align-items: center;
          justify-content: center;
          width: 42px;
          height: 42px;
          border: 0;
          border-radius: 11px;
          background: #edf6f1;
          color: var(--cp-green);
        }

        /* BUTTONS */

        .primary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 9px;
          border: 1px solid var(--cp-green);
          border-radius: 12px;
          padding: 12px 18px;
          background: var(--cp-green);
          color: white;
          font-weight: 800;
          box-shadow: 0 7px 18px #07534420;
          transition: .2s ease;
        }

        .primary-button:hover {
          background: var(--cp-dark);
          transform: translateY(-1px);
        }

        .primary-button:disabled,
        .secondary-button:disabled {
          opacity: .55;
          cursor: not-allowed;
          transform: none;
        }

        .secondary-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 1px solid #d6e4dc;
          border-radius: 12px;
          padding: 11px 16px;
          background: white;
          color: var(--cp-green);
          font-weight: 750;
          transition: .2s ease;
        }

        .secondary-button:hover {
          background: #edf6f1;
        }

        /* HERO */

        .cp-hero {
          max-width: 1240px;
          margin: 34px auto 62px;
          padding: 0 24px;
          display: grid;
          grid-template-columns: .82fr 1.18fr;
          gap: 38px;
          align-items: center;
        }

        .cp-hero-copy {
          padding: 24px 0;
        }

        .cp-eyebrow,
        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: #16866a;
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1.5px;
        }

        .cp-hero-copy h1 {
          margin: 18px 0;
          color: #123e33;
          font-size: clamp(42px,5vw,68px);
          line-height: 1.04;
          letter-spacing: -2.8px;
        }

        .cp-hero-copy h1 span {
          color: #239b76;
        }

        .cp-hero-copy > p {
          max-width: 470px;
          color: #65766e;
          font-size: 17px;
          line-height: 1.8;
        }

        .cp-hero-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 26px;
        }

        .cp-trust-note {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 24px;
          color: #698077;
          font-size: 13px;
          font-weight: 700;
        }

        .cp-hero-photo {
          position: relative;
          min-height: 470px;
          overflow: hidden;
          border-radius: 28px;
          background-image: url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1600&q=88');
          background-position: center;
          background-size: cover;
          box-shadow: 0 24px 55px #0f392b2e;
          isolation: isolate;
        }

        .cp-photo-shade {
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            90deg,
            #032b22dc,
            #032b2285 55%,
            #032b221f
          );
        }

        .cp-photo-content {
          position: absolute;
          inset: auto 0 0;
          padding: clamp(22px,4vw,42px);
          color: white;
        }

        .cp-photo-kicker {
          color: #d5f3e5;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .cp-photo-content h2 {
          margin: 12px 0 8px;
          color: white;
          font-size: clamp(28px,3vw,42px);
          line-height: 1.12;
          letter-spacing: -1.3px;
        }

        .cp-photo-content > p {
          margin-bottom: 22px;
          color: #e4f0e9;
        }

        .cp-hero-search {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 8px 8px 16px;
          border-radius: 15px;
          background: white;
          color: #5b7167;
          box-shadow: 0 12px 32px #0003;
        }

        .cp-hero-search input {
          flex: 1;
          min-width: 0;
          border: 0 !important;
          outline: 0;
          box-shadow: none !important;
          padding: 11px 0;
          background: transparent;
          color: #193b31;
        }

        .cp-hero-search > button:not(.cp-search-submit) {
          display: flex;
          border: 0;
          background: transparent;
          color: #526a60;
        }

        .cp-search-submit {
          border: 0;
          border-radius: 10px;
          padding: 12px 20px;
          background: #08765e;
          color: white;
          font-weight: 850;
        }

        .cp-quick-categories {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 16px;
        }

        .cp-quick-categories button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          border: 1px solid #ffffff59;
          border-radius: 999px;
          padding: 7px 11px;
          background: #ffffff21;
          color: white;
          font-size: 12px;
          font-weight: 750;
        }

        /* MARKETPLACE */

        .marketplace-section {
          max-width: 1240px;
          margin: 0 auto;
          padding: 30px 24px 76px;
        }

        .section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          margin-bottom: 25px;
        }

        .section-heading h2 {
          margin: 9px 0;
          color: #143f34;
          font-size: 34px;
          letter-spacing: -1.1px;
        }

        .section-heading p {
          color: var(--cp-muted);
        }

        .marketplace-search {
          display: flex;
          align-items: center;
          gap: 10px;
          max-width: 680px;
          margin-bottom: 20px;
          border: 1px solid #dfe9e2;
          border-radius: 14px;
          padding: 5px 14px;
          background: white;
          color: #718078;
          box-shadow: 0 8px 24px #1941300d;
        }

        .marketplace-search input {
          flex: 1;
          min-width: 0;
          border: 0 !important;
          outline: 0;
          box-shadow: none !important;
          padding: 12px 0;
          background: transparent;
        }

        .marketplace-search button {
          display: flex;
          border: 0;
          background: transparent;
          color: #63776c;
        }

        .category-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin: 22px 0 30px;
          scroll-margin-top: 100px;
        }

        .category-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #e0e9e3;
          border-radius: 999px;
          padding: 11px 16px;
          background: white;
          color: #536b60;
          font-weight: 750;
          transition: .2s ease;
        }

        .category-button.active,
        .category-button:hover {
          border-color: var(--cp-green);
          background: var(--cp-green);
          color: white;
        }

        .listings-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 20px;
        }

        .listing-card {
          overflow: hidden;
          border: 1px solid #e7eee8;
          border-radius: 19px;
          background: white;
          box-shadow: 0 8px 25px #163e2e0e;
          transition: transform .22s, box-shadow .22s;
        }

        .listing-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 17px 35px #163e2e1f;
        }

        .listing-image-container {
          position: relative;
          height: 205px;
          overflow: hidden;
          background: #edf3ee;
        }

        .listing-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .3s ease;
        }

        .listing-card:hover .listing-image {
          transform: scale(1.04);
        }

        .listing-category {
          position: absolute;
          top: 12px;
          left: 12px;
          border-radius: 999px;
          padding: 6px 10px;
          background: #ffffffed;
          color: var(--cp-green);
          font-size: 11px;
          font-weight: 850;
        }

        .report-button {
          position: absolute;
          top: 10px;
          right: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border: 0;
          border-radius: 50%;
          background: #ffffffed;
          color: #a44c43;
        }

        .listing-card-content {
          padding: 17px;
        }

        .listing-card-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 8px;
        }

        .listing-card-heading h3 {
          margin: 0;
          color: #1b3d32;
          font-size: 16px;
          line-height: 1.4;
        }

        .listing-card-heading strong {
          color: #08765e;
          white-space: nowrap;
          font-size: 15px;
        }

        .listing-description {
          min-height: 38px;
          margin: 10px 0;
          color: #748078;
          font-size: 13px;
          line-height: 1.5;
        }

        .listing-location {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #728078;
          font-size: 12px;
        }

        .listing-condition {
          min-height: 25px;
          margin-top: 8px;
        }

        .listing-condition span {
          display: inline-block;
          border-radius: 6px;
          padding: 4px 7px;
          background: #f1f6f2;
          color: #587466;
          font-size: 11px;
          font-weight: 750;
        }

        .listing-card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          margin-top: 13px;
          padding-top: 13px;
          border-top: 1px solid #edf1ed;
        }

        .seller-name {
          color: #64756c;
          font-size: 12px;
          font-weight: 750;
        }

        .seller-own-label {
          color: #16866a;
          font-size: 12px;
          font-weight: 850;
        }

        .contact-seller-button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border-radius: 10px;
          padding: 9px 12px;
          background: #e9f7ef;
          color: #08734f;
          font-size: 12px;
          font-weight: 850;
          text-decoration: none;
        }

        /* SELLER PROMOTION */

        .sell-banner {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          max-width: 1192px;
          margin: 0 auto 70px;
          overflow: hidden;
          border-radius: 25px;
          padding: 45px;
          background: linear-gradient(120deg,#06483b,#08775c);
          color: white;
        }

        .sell-banner h2 {
          color: white;
          font-size: clamp(26px,4vw,38px);
          line-height: 1.2;
        }

        .sell-banner p {
          color: #d9eee4;
          line-height: 1.7;
        }

        .sell-banner .eyebrow {
          color: #bde8d2;
        }

        .sell-banner .primary-button {
          border-color: #e9bd69;
          background: #e9bd69;
          color: #193c31;
        }

        .sell-banner-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 150px;
          height: 150px;
          border: 1px solid #ffffff30;
          border-radius: 35px;
          background: #ffffff12;
          color: #d8f1e4;
          transform: rotate(-8deg);
        }

        /* FOOTER */

        .footer {
          padding: 55px 24px 20px;
          background: #082f28;
          color: #eaf4ed;
        }

        .footer-content {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr;
          gap: 40px;
          max-width: 1192px;
          margin: auto;
        }

        .footer-brand h2 {
          color: white;
          font-size: 27px;
        }

        .footer-brand p,
        .footer-links button {
          color: #c2d7cb;
        }

        .footer-links {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 10px;
        }

        .footer-links h3 {
          color: white;
        }

        .footer-links button {
          border: 0;
          padding: 0;
          background: transparent;
          text-align: left;
        }

        .footer-links button:hover {
          color: #8ed5b5;
        }

        .footer-bottom {
          display: flex;
          justify-content: space-between;
          gap: 15px;
          max-width: 1192px;
          margin: 35px auto 0;
          padding-top: 18px;
          border-top: 1px solid #ffffff20;
          color: #b8cfc2;
          font-size: 12px;
        }

        /* MODALS */

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow-y: auto;
          padding: 20px;
          background: #061f19a8;
          backdrop-filter: blur(5px);
        }

        .listing-modal {
          position: relative;
          width: min(100%,560px);
          max-height: 90vh;
          overflow-y: auto;
          border: 1px solid #e4eee7;
          border-radius: 22px;
          padding: 30px;
          background: white;
          box-shadow: 0 25px 80px #052a2040;
        }

        .listing-modal h2 {
          margin: 10px 0 20px;
          color: #0a4b3d;
          font-size: 28px;
          letter-spacing: -1px;
        }

        .close-modal {
          position: sticky;
          top: 0;
          float: right;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 38px;
          height: 38px;
          margin: -8px -8px 0 0;
          border: 0;
          border-radius: 50%;
          background: #edf6f1;
          color: var(--cp-green);
        }

        .listing-modal form {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .listing-modal label {
          margin-top: 8px;
          color: #35584a;
          font-size: 13px;
          font-weight: 800;
        }

        .listing-modal input,
        .listing-modal select,
        .listing-modal textarea {
          width: 100%;
          border: 1px solid #dce7df;
          border-radius: 10px;
          outline: 0;
          padding: 12px;
          background: #fbfdfb;
          color: #183b32;
        }

        .listing-modal input:focus,
        .listing-modal select:focus,
        .listing-modal textarea:focus {
          border-color: #16866a;
          box-shadow: 0 0 0 3px #16866a18;
        }

        .image-upload {
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 10px;
          min-height: 130px;
          overflow: hidden;
          border: 1px dashed #a8c6b5;
          border-radius: 13px;
          padding: 15px;
          background: #f7faf7;
        }

        .image-upload img {
          width: 100%;
          max-height: 220px;
          border-radius: 10px;
          object-fit: contain;
        }

        .image-upload-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 20px;
          color: #628071;
        }

        .image-upload input {
          padding: 8px;
          background: white;
        }

        .empty-state,
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 12px;
          min-height: 220px;
          border: 1px dashed #d4e3d8;
          border-radius: 18px;
          padding: 25px;
          background: #fbfdfb;
           }

        .empty-state h3,
        .loading-state h3 {
          margin: 0;
          color: #244b3c;
          font-size: 19px;
        }

        .empty-state p,
        .loading-state p {
          max-width: 420px;
          margin: 0;
          color: #78877e;
          line-height: 1.6;
          text-align: center;
        }

        /* ADMIN DASHBOARD */

        .cp-admin-modal {
          width: min(96vw, 1040px);
          max-width: 1040px;
          max-height: 92vh;
          overflow-y: auto;
          border: 1px solid #e4eee7;
          border-radius: 24px;
          padding: 28px;
          background: #fff;
          box-shadow: 0 25px 80px #052a2040;
        }

        .cp-admin-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 18px;
          padding-bottom: 22px;
          border-bottom: 1px solid #e8eee9;
        }

        .cp-admin-header h2 {
          margin: 8px 0 5px;
          color: #0a4b3d;
          font-size: 30px;
          letter-spacing: -1px;
        }

        .cp-admin-header p {
          margin: 0;
          color: #718078;
          font-size: 13px;
        }

        .cp-admin-stats {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
          gap: 14px;
          margin: 24px 0;
        }

        .cp-admin-stat {
          padding: 19px;
          border: 1px solid #e2ece5;
          border-radius: 17px;
          background: #f7faf7;
        }

        .cp-admin-stat span {
          display: block;
          color: #718078;
          font-size: 12px;
          font-weight: 750;
        }

        .cp-admin-stat strong {
          display: block;
          margin-top: 9px;
          color: #075344;
          font-size: 29px;
          letter-spacing: -1px;
        }

        .cp-admin-stat small {
          display: block;
          margin-top: 5px;
          color: #849188;
          font-size: 11px;
        }

        .cp-admin-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin: 25px 0 17px;
        }

        .cp-admin-toolbar h3 {
          margin: 0;
          color: #174b3b;
          font-size: 19px;
        }

        .cp-admin-search {
          display: flex;
          align-items: center;
          gap: 8px;
          min-width: min(100%,260px);
          border: 1px solid #dfe9e2;
          border-radius: 11px;
          padding: 9px 12px;
          background: #fff;
          color: #718078;
        }

        .cp-admin-search input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: 0;
          background: transparent;
          color: #183b32;
        }

        .cp-admin-modal .admin-tabs {
          display: flex;
          gap: 9px;
          margin: 22px 0;
          border-radius: 14px;
          padding: 9px;
          background: #f0f6f1;
        }

        .cp-admin-modal .admin-tabs button {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 0;
          border-radius: 10px;
          padding: 12px 15px;
          background: transparent;
          color: #61756a;
          font-size: 13px;
          font-weight: 800;
          transition: .2s ease;
        }

        .cp-admin-modal .admin-tabs button.active {
          background: #075344;
          color: white;
          box-shadow: 0 5px 13px #07534425;
        }

        .cp-admin-modal .admin-report-item {
          margin: 13px 0;
          border: 1px solid #e2ece5;
          border-radius: 16px;
          padding: 18px;
          background: #fff;
          transition: .2s ease;
        }

        .cp-admin-modal .admin-report-item:hover {
          border-color: #b8d5c4;
          box-shadow: 0 8px 22px #164b3c0c;
        }

        .cp-admin-modal .admin-report-item h3 {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0 0 10px;
          color: #164b3c;
          font-size: 16px;
        }

        .cp-admin-modal .admin-report-item p {
          margin: 7px 0;
          color: #687970;
          font-size: 13px;
          line-height: 1.6;
        }

        .cp-admin-modal .admin-report-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 15px;
        }

        .cp-admin-modal .admin-report-actions button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border: 1px solid #dce8df;
          border-radius: 9px;
          padding: 9px 13px;
          background: #f7faf7;
          color: #315d49;
          font-size: 12px;
          font-weight: 800;
        }

        .cp-admin-modal .admin-report-actions button:hover {
          background: #eaf5ee;
        }

        .cp-admin-modal .admin-report-actions button.danger {
          border-color: #f0d7d3;
          background: #fff6f5;
          color: #a64b40;
        }

        .cp-admin-user {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin: 10px 0;
          border: 1px solid #e5ede7;
          border-radius: 14px;
          padding: 15px;
          background: #fff;
        }

        .cp-admin-user-info {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .cp-admin-user-avatar {
          display: flex;
          flex-shrink: 0;
          align-items: center;
          justify-content: center;
          width: 43px;
          height: 43px;
          border-radius: 13px;
          background: #e9f4ef;
          color: #075344;
          font-weight: 900;
        }

        .cp-admin-user-info h4 {
          margin: 0 0 5px;
          color: #244b3c;
          font-size: 14px;
        }

        .cp-admin-user-info p {
          overflow-wrap: anywhere;
          margin: 0;
          color: #849188;
          font-size: 12px;
        }

        .cp-admin-user-date {
          flex-shrink: 0;
          color: #7c8b81;
          font-size: 11px;
        }

        .admin-status {
          display: inline-flex;
          align-items: center;
          border-radius: 999px;
          padding: 5px 9px;
          background: #edf6f1;
          color: #08734f;
          font-size: 11px;
          font-weight: 850;
        }

        .admin-status.pending {
          background: #fff6e8;
          color: #a56a13;
        }

        .admin-status.resolved {
          background: #e9f7ef;
          color: #08734f;
        }

        /* GENERAL RESPONSIVENESS */

        @media (max-width: 1100px) {
          .listings-grid {
            grid-template-columns: repeat(3,minmax(0,1fr));
          }

          .nav-links button {
            gap: 5px;
            padding: 9px 8px;
            font-size: 12px;
          }

          .nav-container {
            gap: 10px;
          }
        }

        @media (max-width: 980px) {
          .nav-container {
            padding: 0 16px;
          }

          .nav-links {
            display: none;
          }

          .nav-links.open {
            position: absolute;
            top: 76px;
            left: 12px;
            right: 12px;
            display: flex;
            flex-direction: column;
            align-items: stretch;
            gap: 5px;
            border: 1px solid #e3ece5;
            border-radius: 16px;
            padding: 14px;
            background: white;
            box-shadow: 0 16px 35px #0002;
          }

          .nav-links.open button {
            justify-content: flex-start;
            padding: 13px;
            font-size: 14px;
          }

          .mobile-menu-button {
            display: inline-flex;
          }

          .cp-hero {
            grid-template-columns: 1fr;
            gap: 22px;
            margin-top: 20px;
          }

          .cp-hero-copy {
            padding: 8px 0;
          }

          .cp-hero-photo {
            min-height: 430px;
          }

          .listings-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .sell-banner {
            margin-right: 20px;
            margin-left: 20px;
          }
        }

        @media (max-width: 600px) {
          .nav-container {
            min-height: 66px;
            padding: 0 12px;
          }

          .logo {
            font-size: 22px;
          }

          .nav-actions {
            gap: 6px;
          }

          .profile-button span,
          .logout-button {
            display: none;
          }

          .cp-hero {
            margin: 14px auto 42px;
            padding: 0 14px;
          }

          .cp-hero-copy h1 {
            font-size: 43px;
            letter-spacing: -1.8px;
          }

          .cp-hero-copy > p {
            font-size: 15px;
          }

          .cp-hero-photo {
            min-height: 430px;
            border-radius: 20px;
          }

          .cp-photo-content {
            padding: 20px;
          }

          .cp-photo-content h2 {
            font-size: 30px;
          }

          .cp-hero-search {
            flex-wrap: wrap;
            gap: 7px;
            padding: 8px 9px;
          }

          .cp-hero-search input {
            flex-basis: calc(100% - 40px);
          }

          .cp-search-submit {
            width: 100%;
          }

          .marketplace-section {
            padding: 20px 14px 52px;
          }

          .section-heading {
            align-items: flex-start;
            gap: 14px;
          }

          .section-heading h2 {
            font-size: 28px;
          }

          .section-heading p {
            font-size: 13px;
          }

          .marketplace-search {
            max-width: 100%;
          }

          .category-list {
            gap: 8px;
          }

          .category-button {
            padding: 9px 12px;
            font-size: 12px;
          }

          .listings-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
            gap: 11px;
          }

          .listing-image-container {
            height: 145px;
          }

          .listing-card-content {
            padding: 12px;
          }

          .listing-card-heading {
            flex-direction: column;
            gap: 5px;
          }

          .listing-card-heading h3 {
            font-size: 14px;
          }

          .listing-card-heading strong {
            font-size: 14px;
          }

          .listing-description {
            min-height: 34px;
            font-size: 12px;
          }

          .listing-card-footer {
            align-items: flex-start;
            flex-direction: column;
          }

          .contact-seller-button {
            width: 100%;
            justify-content: center;
          }

          .sell-banner {
            align-items: flex-start;
            flex-direction: column;
            gap: 25px;
            margin: 0 14px 48px;
            border-radius: 20px;
            padding: 27px 22px;
          }

          .sell-banner-icon {
            width: 90px;
            height: 90px;
            border-radius: 23px;
          }

          .footer {
            padding: 40px 18px 18px;
          }

          .footer-content {
            grid-template-columns: 1fr 1fr;
            gap: 28px 18px;
          }

          .footer-brand {
            grid-column: 1 / -1;
          }

          .footer-bottom {
            flex-direction: column;
            font-size: 11px;
          }

          .listing-modal {
            padding: 22px 17px;
          }

          .listing-modal h2 {
            font-size: 24px;
          }

          .cp-admin-modal {
            width: 100%;
            max-height: 94vh;
            border-radius: 18px;
            padding: 18px 14px;
          }

          .cp-admin-header h2 {
            font-size: 24px;
          }

          .cp-admin-stats {
            grid-template-columns: repeat(2,minmax(0,1fr));
            gap: 9px;
          }

          .cp-admin-stat {
            padding: 13px;
          }

          .cp-admin-stat strong {
            font-size: 24px;
          }

          .cp-admin-modal .admin-tabs {
            flex-direction: column;
          }

          .cp-admin-modal .admin-report-actions button {
            flex: 1;
          }

          .cp-admin-user {
            align-items: flex-start;
            flex-direction: column;
          }

          .cp-admin-user-date {
            padding-left: 55px;
          }
        }

        @media (max-width: 360px) {
          .listings-grid {
            grid-template-columns: 1fr;
          }

          .listing-image-container {
            height: 200px;
          }

          .cp-hero-copy h1 {
            font-size: 37px;
          }

          .cp-hero-photo {
            min-height: 460px;
          }

          .footer-content {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

export default App;