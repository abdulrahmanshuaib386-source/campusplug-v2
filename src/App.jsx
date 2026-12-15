import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase.js';

import Auth from './Auth';
import Notifications from './Notifications';
import Messages from './Messages';
import PurchaseHistory from './PurchaseHistory';
import SellerDashboard from './SellerDashboard';
import PurchaseTracking from './PurchaseTracking';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marketplace from './components/Marketplace';
import SellBanner from './components/SellBanner';
import Footer from './components/Footer';
import AdminDashboard from './components/AdminDashboard';
import ProductDetails from './components/ProductDetails';
import StudentProfile from './components/StudentProfile';

import './App.css';

import {
  X,
  Plus,
  Pencil,
  Trash2,
  ImagePlus,
  Flag,
  ShoppingBag,
  User,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Eye
} from 'lucide-react';

const fallbackImage =
  'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600';

const categories = [
  'Books',
  'Gadgets',
  'Electronics',
  'Fashion',
  'Food',
  'Accommodation',
  'Services',
  'Other'
];

const reportReasons = [
  'Fake listing',
  'Scam or fraud',
  'Wrong information',
  'Inappropriate content',
  'Prohibited item',
  'Other'
];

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

const formatListing = item => ({
  ...item,
  id: item.id,
  sellerId: item.seller_id,
  seller_id: item.seller_id,
  title: item.title,
  price: item.price,
  category: item.category,
  location: item.location,
  seller: item.seller || 'Student',
  seller_name: item.seller_name || item.seller || 'Student',
  image: item.image_url || fallbackImage,
  image_url: item.image_url || fallbackImage,
  description: item.description || '',
  phone: item.whatsapp || '',
  whatsapp: item.whatsapp || '',
  condition: item.condition || 'Used'
});

function App() {
  // ==========================================
  // AUTHENTICATION AND USER STATE
  // ==========================================

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // ==========================================
  // MARKETPLACE STATE
  // ==========================================

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [activePage, setActivePage] = useState('home');
  const [marketplaceSearch, setMarketplaceSearch] = useState('');

  const [savedListings, setSavedListings] = useState([]);

  // ==========================================
  // MODAL STATE
  // ==========================================

  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [showMyListings, setShowMyListings] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showListingDetails, setShowListingDetails] = useState(false);

  const [selectedListing, setSelectedListing] = useState(null);
  const [reportingListing, setReportingListing] = useState(null);

  // ==========================================
  // LISTING FORM STATE
  // ==========================================

  const [editingListingId, setEditingListingId] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');

  const [savingListing, setSavingListing] = useState(false);

  // ==========================================
  // PROFILE STATE
  // ==========================================

  const [savingProfile, setSavingProfile] = useState(false);

  const [profileForm, setProfileForm] = useState({
    full_name: '',
    university: '',
    whatsapp: ''
  });

  // ==========================================
  // ADMIN STATE
  // ==========================================

  const [reports, setReports] = useState([]);
  const [users, setUsers] = useState([]);

  const [loadingReports, setLoadingReports] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [adminActionLoading, setAdminActionLoading] = useState(null);

  // ==========================================
  // REPORT STATE
  // ==========================================

  const [reportReason, setReportReason] = useState('Scam or fraud');
  const [reportDetails, setReportDetails] = useState('');
  const [submittingReport, setSubmittingReport] = useState(false);

  // ==========================================
  // AUTHENTICATION
  // ==========================================

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;

    const loadSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error('Session error:', error.message);
      }

      if (mounted) {
        setUser(data?.session?.user || null);
      }
    };

    loadSession();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return;

        setUser(session?.user || null);

        if (event === 'PASSWORD_RECOVERY') {
          setShowAuth(true);
        }
      }
    );

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  // ==========================================
  // LOAD USER PROFILE
  // ==========================================

  useEffect(() => {
    if (!supabase || !user?.id) {
      setProfile(null);
      return;
    }

    let mounted = true;

    const loadProfile = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Profile loading error:', error.message);
        return;
      }

      if (mounted) {
        setProfile(data);
      }
    };

    loadProfile();

    return () => {
      mounted = false;
    };
  }, [user]);

  // ==========================================
  // CHECK ADMIN ACCESS
  // ==========================================

  useEffect(() => {
    if (!supabase || !user?.id) {
      setIsAdmin(false);
      return;
    }

    let mounted = true;

    const checkAdmin = async () => {
      const { data, error } = await supabase
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Admin check error:', error.message);

        if (mounted) {
          setIsAdmin(false);
        }

        return;
      }

      if (mounted) {
        setIsAdmin(Boolean(data));
      }
    };

    checkAdmin();

    return () => {
      mounted = false;
    };
  }, [user]);

  // ==========================================
  // LOAD ACTIVE LISTINGS
  // ==========================================

  const fetchListings = async () => {
    if (!supabase) {
      setLoading(false);
      return;
    }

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

  useEffect(() => {
    fetchListings();
  }, []);

  // ==========================================
  // DERIVED DATA
  // ==========================================

  const myListings = useMemo(
    () => listings.filter(item => item.sellerId === user?.id),
    [listings, user]
  );

  // ==========================================
  // AUTHENTICATION ACTIONS
  // ==========================================

  const handleAuthSuccess = authenticatedUser => {
    if (authenticatedUser) {
      setUser(authenticatedUser);
    }

    setShowAuth(false);
  };

  const handleLogout = async () => {
    if (!window.confirm('Are you sure you want to log out?')) {
      return;
    }

    if (!supabase) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert('Could not log out: ' + error.message);
      return;
    }

    setUser(null);
    setProfile(null);
    setIsAdmin(false);
    setActivePage('home');

    setShowProfile(false);
    setShowMyListings(false);
    setShowForm(false);
    setShowListingDetails(false);
    setSelectedListing(null);

    alert('You have been logged out successfully.');
  };

  // ==========================================
  // NAVIGATION
  // ==========================================

  const navigate = page => {
    if (page === 'sell') {
      openNewListing();
      return;
    }

    if (page === 'admin') {
      openAdminDashboard();
      return;
    }

    if (page === 'my-listings') {
      if (!user) {
        setShowAuth(true);
        return;
      }

      setShowProfile(false);
      setShowMyListings(true);
      return;
    }

    if (
      [
        'seller-dashboard',
        'messages',
        'purchase-history',
        'purchase-tracking'
      ].includes(page) && !user
    ) {
      setShowAuth(true);
      return;
    }

    const availablePages = [
      'home',
      'marketplace',
      'categories',
      'seller-dashboard',
      'messages',
      'purchase-history',
      'purchase-tracking'
    ];

    if (!availablePages.includes(page)) {
      alert('This feature is not available yet.');
      return;
    }

    setActivePage(page);
    setShowProfile(false);
    setShowMyListings(false);

    if (page === 'home') {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }

    if (page === 'marketplace' || page === 'categories') {
      setTimeout(() => {
        document.getElementById('marketplace')
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  // ==========================================
  // LISTING FORM
  // ==========================================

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

  const handleImageChange = event => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image must not exceed 5MB.');
      event.target.value = '';
      return;
    }

    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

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

  const handleEditListing = item => {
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

  const uploadListingImage = async () => {
    if (!imageFile) {
      return form.image.trim() || null;
    }

    const extension =
      imageFile.name.split('.').pop()?.toLowerCase() || 'jpg';

    const path =
      `${user.id}/${Date.now()}-${Math.random()
        .toString(36).slice(2)}.${extension}`;

    const { error } = await supabase.storage
      .from('listing-images')
      .upload(path, imageFile, {
        cacheControl: '3600',
        upsert: false,
        contentType: imageFile.type
      });

    if (error) throw error;

    const { data } = supabase.storage
      .from('listing-images')
      .getPublicUrl(path);

    return data.publicUrl;
  };

  const handleSubmit = async event => {
    event.preventDefault();

    if (!user) {
      setShowAuth(true);
      return;
    }

    setSavingListing(true);

    try {
      const imageUrl = await uploadListingImage();

      const listingData = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        location: form.location.trim(),
        whatsapp: form.phone.trim(),
        image_url: imageUrl,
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

        setListings(previous =>
          previous.map(item =>
            item.id === editingListingId
              ? formatListing(data)
              : item
          )
        );

        alert('Your listing has been updated successfully.');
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

        setListings(previous => [
          formatListing(data),
          ...previous
        ]);

        alert('Your listing has been published successfully.');
      }

      resetListingForm();
    } catch (error) {
      console.error('Listing error:', error);

      alert('Could not save listing: ' + error.message);
    } finally {
      setSavingListing(false);
    }
  };

  const handleDeleteListing = async item => {
    if (!window.confirm(`Delete "${item.title}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('listings')
        .delete()
        .eq('id', item.id)
        .eq('seller_id', user.id);

      if (error) throw error;

      setListings(previous =>
        previous.filter(listing => listing.id !== item.id)
      );

      alert('Listing deleted successfully.');
    } catch (error) {
      alert('Could not delete listing: ' + error.message);
    }
  };
  // ==========================================
  // LISTING REPORTING
  // ==========================================

  const openReportForm = item => {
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

  const handleReportSubmit = async event => {
    event.preventDefault();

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
      alert('Could not submit report: ' + error.message);
    } finally {
      setSubmittingReport(false);
    }
  };

  // ==========================================
  // ADMIN DATA
  // ==========================================

  const fetchReports = async () => {
    if (!isAdmin) return;

    setLoadingReports(true);

    try {
      const { data: rows, error } = await supabase
        .from('listing_reports')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      const ids = [
        ...new Set((rows || []).map(row => row.listing_id))
      ];

      let listingMap = {};

      if (ids.length) {
        const { data: relatedListings, error: listingError } =
          await supabase
            .from('listings')
            .select('id, title, seller_id, status')
            .in('id', ids);

        if (listingError) throw listingError;

        listingMap = Object.fromEntries(
          (relatedListings || []).map(item => [
            item.id,
            item
          ])
        );
      }

      setReports(
        (rows || []).map(report => ({
          ...report,
          listing: listingMap[report.listing_id] || null
        }))
      );
    } catch (error) {
      console.error('Reports error:', error);

      alert('Could not load reports: ' + error.message);
    } finally {
      setLoadingReports(false);
    }
  };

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
      console.error('Users error:', error);

      alert('Could not load users: ' + error.message);
    } finally {
      setLoadingUsers(false);
    }
  };

  const openAdminDashboard = async () => {
    if (!isAdmin) {
      alert('You do not have administrator access.');
      return;
    }

    setActivePage('admin');

    await Promise.all([
      fetchReports(),
      fetchUsers()
    ]);
  };

  const refreshAdmin = async () => {
    await Promise.all([
      fetchListings(),
      fetchReports(),
      fetchUsers()
    ]);
  };

  // ==========================================
  // UPDATE REPORT STATUS
  // ==========================================

  const updateReportStatus = async (reportOrId, status) => {
    const reportId =
      typeof reportOrId === 'object'
        ? reportOrId.id
        : reportOrId;

    if (!reportId) return;

    setAdminActionLoading(reportId);

    try {
      const { error } = await supabase
        .from('listing_reports')
        .update({ status })
        .eq('id', reportId);

      if (error) throw error;

      setReports(previous =>
        previous.map(report =>
          report.id === reportId
            ? { ...report, status }
            : report
        )
      );
    } catch (error) {
      alert('Could not update report: ' + error.message);
    } finally {
      setAdminActionLoading(null);
    }
  };

  // ==========================================
  // ADMIN LISTING MANAGEMENT
  // ==========================================

  const removeAdminListing = async listing => {
    if (!window.confirm(
      `Remove "${listing.title}" from the marketplace?`
    )) {
      return;
    }

    try {
      const { error } = await supabase
        .from('listings')
        .update({ status: 'removed' })
        .eq('id', listing.id);

      if (error) throw error;

      setListings(previous =>
        previous.filter(item => item.id !== listing.id)
      );

      alert('Listing removed successfully.');
    } catch (error) {
      alert('Could not remove listing: ' + error.message);
    }
  };

  const removeReportedListing = async report => {
    if (!window.confirm('Remove this reported listing?')) {
      return;
    }

    setAdminActionLoading(report.id);

    try {
      const { data: listing, error: fetchError } = await supabase
        .from('listings')
        .select('*')
        .eq('id', report.listing_id)
        .single();

      if (fetchError) throw fetchError;

      const { error: listingError } = await supabase
        .from('listings')
        .update({ status: 'removed' })
        .eq('id', report.listing_id);

      if (listingError) throw listingError;

      const { error: reportError } = await supabase
        .from('listing_reports')
        .update({ status: 'action_taken' })
        .eq('id', report.id);

      if (reportError) throw reportError;

      await supabase.from('notifications').insert({
        user_id: listing.seller_id,
        title: 'Listing removed',
        message:
          `Your listing "${listing.title}" has been removed following an administrative review.`,
        type: 'listing_removed',
        related_listing_id: listing.id
      });

      setListings(previous =>
        previous.filter(item => item.id !== listing.id)
      );

      setReports(previous =>
        previous.map(item =>
          item.id === report.id
            ? { ...item, status: 'action_taken' }
            : item
        )
      );

      alert('Reported listing removed successfully.');
    } catch (error) {
      alert('Could not remove listing: ' + error.message);
    } finally {
      setAdminActionLoading(null);
    }
  };

  // ==========================================
  // PROFILE MANAGEMENT
  // ==========================================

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

    setShowProfile(true);
  };

  const handleProfileSave = async event => {
    event.preventDefault();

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
        })
        .select()
        .single();

      if (error) throw error;

      setProfile(data);

      alert('Your profile has been updated.');
    } catch (error) {
      alert('Could not save profile: ' + error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  // ==========================================
  // MARKETPLACE ACTIONS
  // ==========================================

  const handleContactSeller = listing => {
    if (!listing.whatsapp && !listing.phone) {
      alert('The seller has not provided a WhatsApp number.');
      return;
    }

    const number = String(
      listing.whatsapp || listing.phone
    )
      .replace(/\D/g, '')
      .replace(/^234/, '')
      .replace(/^0/, '');

    const message = encodeURIComponent(
      `Hello, I saw your "${listing.title}" listing on CampusPlug. Is it still available?`
    );

    window.open(
      `https://wa.me/234${number}?text=${message}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleSaveListing = listing => {
    setSavedListings(previous =>
      previous.includes(listing.id)
        ? previous.filter(id => id !== listing.id)
        : [...previous, listing.id]
    );
  };

  const handleViewListing = listing => {
    setSelectedListing(listing);
    setShowListingDetails(true);
  };

  const adminListings = listings.map(item => ({
    ...item,
    seller_id: item.sellerId,
    image_url: item.image,
    whatsapp: item.phone
  }));

  const formatPrice = price =>
    `₦${Number(price || 0).toLocaleString('en-NG')}`;

  // ==========================================
  // PROFILE NAVIGATION
  // ==========================================

  const handleProfileNavigation = page => {
    setShowProfile(false);

    if (page === 'my-listings') {
      setShowMyListings(true);
      return;
    }

    if (
      [
        'messages',
        'purchase-history',
        'purchase-tracking',
        'seller-dashboard'
      ].includes(page)
    ) {
      navigate(page);
      return;
    }

    if (page === 'notifications') {
      document.querySelector('.notification-bell')?.click();
      return;
    }

    if (page === 'favorites') {
      alert(
        'Your saved items are available through the Favorites feature when it is connected.'
      );
      return;
    }

    if (page === 'wallet' || page === 'settings') {
      alert('This feature is not available yet.');
      return;
    }

    navigate(page);
  };

  // ==========================================
  // STANDALONE PAGES
  // ==========================================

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

  if (activePage === 'purchase-tracking') {
    return (
      <PurchaseTracking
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

  // ==========================================
  // ADMIN DASHBOARD
  // ==========================================

  if (activePage === 'admin') {
    return (
      <AdminDashboard
        user={user}
        users={users}
        listings={adminListings}
        reports={reports}
        loading={
          loading ||
          loadingReports ||
          loadingUsers
        }
        onRefresh={refreshAdmin}
        onViewUser={person => {
          alert(
            `Name: ${person.full_name || 'Not provided'}\n` +
            `University: ${person.university || 'Not provided'}\n` +
            `WhatsApp: ${person.whatsapp || 'Not provided'}`
          );
        }}
        onViewListing={listing => {
          setSelectedListing(listing);
          setShowListingDetails(true);
          setActivePage('home');
        }}
        onRemoveListing={removeAdminListing}
        onUpdateReport={updateReportStatus}
        onNavigate={() => setActivePage('home')}
        onSignOut={handleLogout}
      />
    );
  }
  // ==========================================
  // MAIN APPLICATION
  // ==========================================

  return (
    <div className="cp-app">

      {/* NAVIGATION */}

      <Navbar
        user={user}
        profile={profile}
        activePage={activePage}
        isAdmin={isAdmin}
        onNavigate={navigate}
        onOpenProfile={openProfileEditor}
        onOpenNotifications={() => {
          document.querySelector('.notification-bell')?.click();
        }}
        onSignIn={() => setShowAuth(true)}
        onSignOut={handleLogout}
      />

      {/* NOTIFICATIONS */}

      {user && <Notifications user={user} />}

      {/* HOMEPAGE HERO */}

      <Hero
        user={user}
        onSearch={query => {
          setMarketplaceSearch(query);
          navigate('marketplace');
        }}
        onBrowse={() => navigate('marketplace')}
        onSell={openNewListing}
      />

      {/* MARKETPLACE */}

      <Marketplace
        listings={listings}
        initialSearch={marketplaceSearch}
        loading={loading}
        currentUser={user}
        savedListings={savedListings}
        onViewListing={handleViewListing}
        onContactSeller={handleContactSeller}
        onSaveListing={handleSaveListing}
        onSell={openNewListing}
      />

      {/* SELLER PROMOTION */}

      <SellBanner
        user={user}
        onSell={openNewListing}
      />

      {/* FOOTER */}

      <Footer
        onNavigate={navigate}
        onOpenAuth={() => setShowAuth(true)}
        onSell={openNewListing}
        onContact={() => {
          window.location.href = 'mailto:support@campusplug.ng';
        }}
      />

      {/* =====================================
          CREATE / EDIT LISTING
      ===================================== */}

      {showForm && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              type="button"
              className="close-modal"
              onClick={resetListingForm}
            >
              <X />
            </button>

            <span className="eyebrow">
              CAMPUSPLUG MARKETPLACE
            </span>

            <h2>
              {editingListingId
                ? 'Edit Listing'
                : 'Create a Listing'}
            </h2>

            <form onSubmit={handleSubmit}>

              <label>Product Name</label>

              <input
                required
                maxLength={100}
                value={form.title}
                onChange={event =>
                  setForm({
                    ...form,
                    title: event.target.value
                  })
                }
                placeholder="e.g. Scientific Calculator"
              />

              <label>Price (₦)</label>

              <input
                type="number"
                required
                min="1"
                value={form.price}
                onChange={event =>
                  setForm({
                    ...form,
                    price: event.target.value
                  })
                }
                placeholder="e.g. 5000"
              />

              <label>Category</label>

              <select
                value={form.category}
                onChange={event =>
                  setForm({
                    ...form,
                    category: event.target.value
                  })
                }
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <label>Condition</label>

              <select
                value={form.condition}
                onChange={event =>
                  setForm({
                    ...form,
                    condition: event.target.value
                  })
                }
              >
                <option>New</option>
                <option>Used</option>
                <option>Fairly Used</option>
              </select>

              <label>Location</label>

              <input
                required
                value={form.location}
                onChange={event =>
                  setForm({
                    ...form,
                    location: event.target.value
                  })
                }
                placeholder="e.g. ABU Samaru"
              />

              <label>WhatsApp Number</label>

              <input
                type="tel"
                required
                value={form.phone}
                onChange={event =>
                  setForm({
                    ...form,
                    phone: event.target.value
                  })
                }
                placeholder="e.g. 08012345678"
              />

              <label>Description</label>

              <textarea
                required
                rows="4"
                maxLength={1000}
                value={form.description}
                onChange={event =>
                  setForm({
                    ...form,
                    description: event.target.value
                  })
                }
                placeholder="Describe your item..."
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

      {/* =====================================
          MY LISTINGS
      ===================================== */}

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
                  onClick={openNewListing}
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

      {/* =====================================
          REPORT LISTING
      ===================================== */}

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
                onChange={event =>
                  setReportReason(event.target.value)
                }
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
                value={reportDetails}
                onChange={event =>
                  setReportDetails(event.target.value)
                }
                placeholder="Tell us more about the issue..."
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

      {/* =====================================
          STUDENT PROFILE
      ===================================== */}

      {showProfile && (
        <StudentProfile
          user={user}
          profile={profile}
          profileForm={profileForm}
          onProfileChange={setProfileForm}
          onSaveProfile={handleProfileSave}
          savingProfile={savingProfile}
          onClose={() => setShowProfile(false)}
          onNavigate={handleProfileNavigation}
          onSignOut={handleLogout}
          isAdmin={isAdmin}
          onOpenAdmin={() => {
            setShowProfile(false);
            openAdminDashboard();
          }}
        />
      )}

      {/* =====================================
          PRODUCT DETAILS
      ===================================== */}

      {showListingDetails && selectedListing && (
        <ProductDetails
          listing={selectedListing}
          user={user}
          onClose={() => {
            setShowListingDetails(false);
            setSelectedListing(null);
          }}
          onContact={handleContactSeller}
          onReport={openReportForm}
          onSave={handleSaveListing}
          isSaved={savedListings.includes(selectedListing.id)}
        />
      )}

      {/* =====================================
          AUTHENTICATION
      ===================================== */}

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