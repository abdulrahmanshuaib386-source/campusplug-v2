import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Auth from './Auth';

import {
  Search, Plus, MapPin, MessageCircle,
  ArrowUpRight, ShoppingBag, Home,
  Utensils, Laptop, BookOpen, Wrench,
  X, Menu, User, List, Pencil, Trash2,
  ImagePlus
} from 'lucide-react';

const categories = [
  { name: 'All', icon: ShoppingBag },
  { name: 'Books', icon: BookOpen },
  { name: 'Gadgets', icon: Laptop },
  { name: 'Accommodation', icon: Home },
  { name: 'Food', icon: Utensils },
  { name: 'Services', icon: Wrench }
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

  // Fetch listings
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
  };
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import Auth from './Auth';

import {
  Search, Plus, MapPin, MessageCircle,
  ArrowUpRight, ShoppingBag, Home,
  Utensils, Laptop, BookOpen, Wrench,
  X, Menu, User, List, Pencil, Trash2,
  ImagePlus
} from 'lucide-react';

const categories = [
  { name: 'All', icon: ShoppingBag },
  { name: 'Books', icon: BookOpen },
  { name: 'Gadgets', icon: Laptop },
  { name: 'Accommodation', icon: Home },
  { name: 'Food', icon: Utensils },
  { name: 'Services', icon: Wrench }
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

  // Fetch listings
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
  };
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

              {/* Image Upload */}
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
      )}

      {/* My Listings Modal */}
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