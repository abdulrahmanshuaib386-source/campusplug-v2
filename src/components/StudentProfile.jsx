import React from 'react';
import {
  X,
  User,
  Mail,
  GraduationCap,
  Phone,
  ShoppingBag,
  Eye,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Settings,
  LogOut,
  Heart,
  Bell,
  Wallet,
  ChevronRight,
  Camera,
  Save
} from 'lucide-react';

const StudentProfile = ({
  user = null,
  profile = null,
  profileForm = {},
  onProfileChange = () => {},
  onSaveProfile = () => {},
  savingProfile = false,
  onClose = () => {},
  onNavigate = () => {},
  onSignOut = () => {},
  onOpenAdmin = () => {},
  isAdmin = false
}) => {
  const fullName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    'CampusPlug Student';

  const email = user?.email || 'No email available';

  const university =
    profile?.university ||
    profileForm.university ||
    'University not added';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase();

  const handleChange = event => {
    onProfileChange({
      ...profileForm,
      [event.target.name]: event.target.value
    });
  };

  const navigationItems = [
    {
      label: 'My Listings',
      description: 'Manage your marketplace listings',
      icon: ShoppingBag,
      action: () => onNavigate('my-listings')
    },
    {
      label: 'Purchase History',
      description: 'View your purchase records',
      icon: Eye,
      action: () => onNavigate('purchase-history')
    },
    {
      label: 'Purchase Tracking',
      description: 'Track your purchases',
      icon: MapPin,
      action: () => onNavigate('purchase-tracking')
    },
    {
      label: 'Messages',
      description: 'Conversations with other students',
      icon: MessageCircle,
      action: () => onNavigate('messages')
    },
    {
      label: 'Favorites',
      description: 'Your saved marketplace items',
      icon: Heart,
      action: () => onNavigate('favorites')
    },
    {
      label: 'Notifications',
      description: 'Your latest updates',
      icon: Bell,
      action: () => onNavigate('notifications')
    },
    {
      label: 'Wallet',
      description: 'Wallet and payment information',
      icon: Wallet,
      action: () => onNavigate('wallet')
    },
    {
      label: 'Settings',
      description: 'Manage your account preferences',
      icon: Settings,
      action: () => onNavigate('settings')
    }
  ];

  return (
    <div className="cp-student-overlay" onClick={onClose}>
      <section
        className="cp-student-profile"
        onClick={event => event.stopPropagation()}
      >

        {/* HEADER */}

        <header className="cp-student-header">
          <div>
            <span className="cp-student-eyebrow">
              CAMPUSPLUG ACCOUNT
            </span>
            <h1>My Profile</h1>
            <p>Manage your student marketplace account.</p>
          </div>

          <button
            type="button"
            className="cp-student-close"
            onClick={onClose}
            aria-label="Close profile"
          >
            <X size={21} />
          </button>
        </header>

        {/* PROFILE HERO */}

        <div className="cp-student-hero">
          <div className="cp-student-avatar">
            {profile?.avatar_url ? (
              <img src={profile.avatar_url} alt={fullName} />
            ) : (
              <span>{initials || 'CP'}</span>
            )}

            <div className="cp-student-avatar-camera">
              <Camera size={15} />
            </div>
          </div>

          <div className="cp-student-identity">
            <div className="cp-student-name-row">
              <h2>{fullName}</h2>
              <span className="cp-student-member-badge">
                <ShieldCheck size={14} />
                Student Member
              </span>
            </div>

            <p>
              <Mail size={14} />
              {email}
            </p>

            <p>
              <GraduationCap size={15} />
              {university}
            </p>
          </div>
        </div>

        {/* ACCOUNT INFORMATION */}

        <div className="cp-student-content">

          <section className="cp-student-section">
            <div className="cp-student-section-heading">
              <div>
                <h3>Personal Information</h3>
                <p>Keep your account information up to date.</p>
              </div>

              <User size={19} />
            </div>

            <form
              className="cp-student-form"
              onSubmit={onSaveProfile}
            >
              <div className="cp-student-form-grid">

                <label>
                  Full Name
                  <div className="cp-student-input">
                    <User size={16} />
                    <input
                      type="text"
                      name="full_name"
                      required
                      value={profileForm.full_name || ''}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                    />
                  </div>
                </label>

                <label>
                  Email Address
                  <div className="cp-student-input disabled">
                    <Mail size={16} />
                    <input
                      type="email"
                      value={email}
                      readOnly
                    />
                  </div>
                </label>

                <label>
                  University
                  <div className="cp-student-input">
                    <GraduationCap size={16} />
                    <input
                      type="text"
                      name="university"
                      value={profileForm.university || ''}
                      onChange={handleChange}
                      placeholder="Your university"
                    />
                  </div>
                </label>

                <label>
                  WhatsApp Number
                  <div className="cp-student-input">
                    <Phone size={16} />
                    <input
                      type="tel"
                      name="whatsapp"
                      value={profileForm.whatsapp || ''}
                      onChange={handleChange}
                      placeholder="Your WhatsApp number"
                    />
                  </div>
                </label>

              </div>

              <button
                type="submit"
                className="cp-student-save"
                disabled={savingProfile}
              >
                <Save size={16} />
                {savingProfile ? 'Saving Changes...' : 'Save Changes'}
              </button>
            </form>
          </section>

          {/* ACCOUNT NAVIGATION */}

          <section className="cp-student-section">
            <div className="cp-student-section-heading">
              <div>
                <h3>My Account</h3>
                <p>Access your marketplace activities.</p>
              </div>

              <ShoppingBag size={19} />
            </div>

            <div className="cp-student-navigation">
              {navigationItems.map(item => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    className="cp-student-nav-item"
                    key={item.label}
                    onClick={item.action}
                  >
                    <span className="cp-student-nav-icon">
                      <Icon size={19} />
                    </span>

                    <span className="cp-student-nav-text">
                      <strong>{item.label}</strong>
                      <small>{item.description}</small>
                    </span>

                    <ChevronRight
                      size={17}
                      className="cp-student-chevron"
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* ADMIN ACCESS */}

          {isAdmin && (
            <button
              type="button"
              className="cp-student-admin"
              onClick={onOpenAdmin}
            >
              <ShieldCheck size={19} />
              <span>
                <strong>Administration</strong>
                <small>Access the CampusPlug admin dashboard</small>
              </span>
              <ChevronRight size={17} />
            </button>
          )}

          {/* SIGN OUT */}

          <button
            type="button"
            className="cp-student-logout"
            onClick={onSignOut}
          >
            <LogOut size={17} />
            Sign Out
          </button>

        </div>

        <footer className="cp-student-footer">
          <span>CampusPlug NG</span>
          <span>Connecting students. Creating opportunities.</span>
        </footer>

      </section>
    </div>
  );
};

export default StudentProfile;