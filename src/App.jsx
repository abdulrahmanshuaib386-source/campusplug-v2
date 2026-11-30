import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Auth from './Auth';

import {
  Search, Plus, MapPin, MessageCircle,
  ArrowUpRight, ShoppingBag, Home,
  Utensils, Laptop, BookOpen, Wrench,
  X, Menu, User
} from 'lucide-react';

const categories = [
  { name: 'All', icon: ShoppingBag },
  { name: 'Books', icon: BookOpen },
  { name: 'Gadgets', icon: Laptop },
  { name: 'Accommodation', icon: Home },
  { name: 'Food', icon: Utensils },
  { name: 'Services', icon: Wrench }
];

const initialListings = [
  {
    id: 1,
    title: 'Engineering Mathematics Textbook',
    price: 4500,
    category: 'Books',
    location: 'ABU Samaru',
    seller: 'Ibrahim',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600',
    description: 'Clean textbook, still in excellent condition.'
  },
  {
    id: 2,
    title: 'Oraimo Wireless Earbuds',
    price: 12000,
    category: 'Gadgets',
    location: 'Samaru',
    seller: 'Daniel',
    image: 'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=600',
    description: 'Working perfectly. Comes with charging case.'
  },
  {
    id: 3,
    title: 'Affordable Student Apartment',
    price: 180000,
    category: 'Accommodation',
    location: 'Samaru',
    seller: 'Musa',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=600',
    description: 'Spacious room close to campus.'
  },
  {
    id: 4,
    title: 'Homemade Jollof Rice',
    price: 1500,
    category: 'Food',
    location: 'ABU Main Campus',
    seller: 'Zainab',
    image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600',
    description: 'Freshly prepared and available for delivery.'
  },
  {
    id: 5,
    title: 'Graphic Design Services',
    price: 3000,
    category: 'Services',
    location: 'Samaru',
    seller: 'Creative Hub',
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600',
    description: 'Professional flyers, logos and social media designs.'
  },
  {
    id: 6,
    title: 'HP Laptop',
    price: 185000,
    category: 'Gadgets',
    location: 'ABU Zaria',
    seller: 'Abdullahi',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600',
    description: 'Good condition. Suitable for students.'
  }
];

function App() {
  const [listings, setListings] = useState(initialListings);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [editProfile, setEditProfile] = useState(false);

  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  const [profileForm, setProfileForm] = useState({
    full_name: '',
    university: '',
    whatsapp: ''
  });

  const [form, setForm] = useState({
    title: '',
    price: '',
    category: 'Books',
    location: 'ABU Samaru',
    image: '',
    description: '',
    phone: ''
  });

  // Authentication and session tracking
  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user || null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user || null);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  // Fetch the logged-in student's profile
  useEffect(() => {
    const fetchProfile = async () => {
      if (!user || !supabase) {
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

  // Fetch marketplace listings
  useEffect(() => {
    const fetchListings = async () => {
      if (!supabase) return;

      try {
        const { data, error } = await supabase
          .from('listings')
          .select('*')
          .eq('status', 'active')
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (data && data.length > 0) {
          const formattedListings = data.map(item => ({
            id: item.id,
            title: item.title,
            price: item.price,
            category: item.category,
            location: item.location,
            seller: 'Student',
            image: item.image_url ||
              'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
            description: item.description,
            phone: item.whatsapp
          }));

          setListings(formattedListings);
        } else {
          setListings([]);
        }
      } catch (error) {
        console.error('Could not load listings:', error.message);
      }
    };

    fetchListings();
  }, []);

  // Search and category filtering
  const filteredListings = listings.filter(item => {
    const matchesCategory =
      activeCategory === 'All' || item.category === activeCategory;

    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Publish listing to Supabase
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!user) {
      alert('Please sign up or log in before posting a listing.');
      setShowAuth(true);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('listings')
        .insert({
          seller_id: user.id,
          title: form.title,
          description: form.description,
          category: form.category,
          price: Number(form.price),
          location: form.location,
          whatsapp: form.phone,
          image_url: form.image || null,
          status: 'active'
        })
        .select()
        .single();

      if (error) throw error;

      const newListing = {
        id: data.id,
        title: data.title,
        price: data.price,
        category: data.category,
        location: data.location,
        seller: 'Student',
        image: data.image_url ||
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
        description: data.description,
        phone: data.whatsapp
      };

      setListings(prev => [newListing, ...prev]);
      setShowForm(false);

      setForm({
        title: '',
        price: '',
        category: 'Books',
        location: 'ABU Samaru',
        image: '',
        description: '',
        phone: ''
      });

      alert('Your listing has been published successfully!');

    } catch (error) {
      console.error('Listing error:', error);
      alert('Could not publish listing: ' + error.message);
    }
  };

  // Save edited profile to Supabase
  const handleProfileSave = async (e) => {
    e.preventDefault();

    if (!user) return;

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
      setEditProfile(false);

      alert('Profile updated successfully!');

    } catch (error) {
      console.error('Profile update error:', error);
      alert('Could not update profile: ' + error.message);
    }
  };

  // Open profile editor with current information
  const openProfileEditor = () => {
    setProfileForm({
      full_name:
        profile?.full_name || user.user_metadata?.full_name || '',
      university:
        profile?.university || user.user_metadata?.university || '',
      whatsapp:
        profile?.whatsapp || user.user_metadata?.whatsapp || ''
    });

    setEditProfile(true);
  };

  const formatPrice = (price) =>
    '₦' + Number(price).toLocaleString('en-NG');

  return (
    <div className="app">

      <header className="navbar">

        <a href="#" className="logo">
          Campus<span>Plug</span><b>.</b>
        </a>

        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <a href="#marketplace">Marketplace</a>
          <a href="#categories">Categories</a>
          <a href="#about">About</a>
        </nav>

        <div className="nav-actions">

          {user ? (
            <>
              <button
                className="outline-button"
                onClick={() => {
                  setShowProfile(true);
                  setEditProfile(false);
                }}
              >
                <User size={17} /> My Profile
              </button>

              <button
                className="outline-button"
                onClick={async () => {
                  await supabase.auth.signOut();
                  setUser(null);
                  setProfile(null);
                  setShowProfile(false);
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
            onClick={() => setShowForm(true)}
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

        <section className="marketplace-section" id="marketplace">

          <div className="marketplace-heading">
            <div>
              <span className="eyebrow">CAMPUS MARKETPLACE</span>
              <h2>Find your next deal.</h2>
              <p>Discover items and services from fellow students.</p>
            </div>

            <button
              className="outline-button"
              onClick={() => setShowForm(true)}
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
                  <img src={item.image} alt={item.title} />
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

        <section className="sell-banner" id="about">

          <div>
            <span className="eyebrow">GOT SOMETHING TO SELL?</span>
            <h2>Your next customer might be on campus.</h2>
            <p>Put your products and services in front of students.</p>
          </div>

          <button
            className="sell-button light"
            onClick={() => setShowForm(true)}
          >
            Start selling <ArrowUpRight size={18} />
          </button>

        </section>

      </main>

      <footer>
        <a href="#" className="logo">
          Campus<span>Plug</span><b>.</b>
        </a>
        <p>Your campus. Your marketplace.</p>
        <small>© 2026 CampusPlug. Built for students.</small>
      </footer>

      {/* Listing form */}
      {showForm && (
        <div className="modal-overlay">
          <div className="listing-modal">

            <button
              className="close-modal"
              onClick={() => setShowForm(false)}
            >
              <X />
            </button>

            <span className="eyebrow">SELL ON CAMPUSPLUG</span>
            <h2>Create a listing</h2>
            <p>Tell students what you have to offer.</p>

            <form onSubmit={handleSubmit}>

              <label>Item or service name</label>
              <input
                required
                placeholder="e.g. Samsung Galaxy phone"
                value={form.title}
                onChange={e => setForm({...form, title: e.target.value})}
              />

              <label>Price (₦)</label>
              <input
                required
                type="number"
                min="1"
                placeholder="e.g. 25000"
                value={form.price}
                onChange={e => setForm({...form, price: e.target.value})}
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={e => setForm({...form, category: e.target.value})}
              >
                {categories.filter(c => c.name !== 'All').map(c => (
                  <option key={c.name}>{c.name}</option>
                ))}
              </select>

              <label>Campus location</label>
              <input
                required
                value={form.location}
                onChange={e => setForm({...form, location: e.target.value})}
              />

              <label>WhatsApp number (with country code)</label>
              <input
                required
                placeholder="2348012345678"
                value={form.phone}
                onChange={e => setForm({...form, phone: e.target.value})}
              />

              <label>Image URL (optional)</label>
              <input
                placeholder="Paste an image link"
                value={form.image}
                onChange={e => setForm({...form, image: e.target.value})}
              />

              <label>Description</label>
              <textarea
                required
                placeholder="Describe your item or service..."
                value={form.description}
                onChange={e => setForm({...form, description: e.target.value})}
              />

              <button className="submit-button" type="submit">
                Publish listing <ArrowUpRight size={18} />
              </button>

            </form>
          </div>
        </div>
      )}

      {/* Authentication window */}
      {showAuth && (
        <Auth
          onClose={() => setShowAuth(false)}
          onAuthSuccess={() => setShowAuth(false)}
        />
      )}

      {/* Student profile window */}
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

            <span className="eyebrow">CAMPUSPLUG ACCOUNT</span>

            <h2>{editProfile ? 'Edit Profile' : 'My Profile'}</h2>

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

                <label>Email address</label>
                <input
                  value={user.email || ''}
                  disabled
                />

                <label>University</label>
                <input
                  required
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
                  required
                  value={profileForm.whatsapp}
                  onChange={e =>
                    setProfileForm({
                      ...profileForm,
                      whatsapp: e.target.value
                    })
                 