import React, { useState } from 'react';
import {
  Menu,
  X,
  Home,
  ShoppingBag,
  Grid2X2,
  PlusCircle,
  LayoutDashboard,
  Bell,
  UserRound,
  LogIn,
  LogOut,
  ShieldCheck,
  ChevronDown,
  Store
} from 'lucide-react';

const Navbar = ({
  user = null,
  profile = null,
  activePage = 'home',
  unreadCount = 0,
  isAdmin = false,

  onNavigate = () => {},
  onOpenProfile = () => {},
  onOpenNotifications = () => {},
  onSignIn = () => {},
  onSignOut = () => {}
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'My Account';

  const avatarLetter = displayName.charAt(0).toUpperCase();

  const navigationItems = [
    {
      label: 'Home',
      page: 'home',
      icon: Home
    },
    {
      label: 'Marketplace',
      page: 'marketplace',
      icon: ShoppingBag
    },
    {
      label: 'Categories',
      page: 'categories',
      icon: Grid2X2
    },
    {
      label: 'Sell',
      page: 'sell',
      icon: PlusCircle
    },
    {
      label: 'Dashboard',
      page: 'seller-dashboard',
      icon: LayoutDashboard
    }
  ];

  const navigate = page => {
    onNavigate(page);
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const handleProfile = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    onOpenProfile();
  };

  const handleNotifications = () => {
    setMobileOpen(false);
    onOpenNotifications();
  };

  return (
    <header className="cp-navbar">
      <div className="cp-nav-container">

        {/* BRAND */}

        <button
          type="button"
          className="cp-logo"
          onClick={() => navigate('home')}
          aria-label="CampusPlug home"
        >
          <span className="cp-logo-mark">
            <Store size={22} strokeWidth={2.5} />
          </span>

          <span>
            CampusPlug<span>NG</span>
          </span>
        </button>

        {/* DESKTOP NAVIGATION */}

        <nav className="cp-nav-links" aria-label="Main navigation">
          {navigationItems.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.page}
                type="button"
                className={`cp-nav-link ${
                  activePage === item.page ? 'active' : ''
                }`}
                onClick={() => navigate(item.page)}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}

          {isAdmin && (
            <button
              type="button"
              className={`cp-nav-link ${
                activePage === 'admin' ? 'active' : ''
              }`}
              onClick={() => navigate('admin')}
            >
              <ShieldCheck size={16} />
              Admin
            </button>
          )}
        </nav>

        {/* RIGHT ACTIONS */}

        <div className="cp-nav-actions">

          {/* NOTIFICATIONS */}

          {user && (
            <button
              type="button"
              className="cp-icon-button"
              onClick={handleNotifications}
              aria-label="Open notifications"
              title="Notifications"
            >
              <Bell size={19} />

              {unreadCount > 0 && (
                <span className="cp-notification-dot">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          )}

          {/* AUTHENTICATED USER */}

          {user ? (
            <div className="cp-profile-wrapper">

              <button
                type="button"
                className="cp-profile-button"
                onClick={() => setProfileOpen(!profileOpen)}
                aria-expanded={profileOpen}
              >
                <span className="cp-profile-avatar">
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt={displayName}
                      className="cp-avatar-image"
                    />
                  ) : (
                    avatarLetter
                  )}
                </span>

                <span>{displayName.split(' ')[0]}</span>

                <ChevronDown size={14} />
              </button>

              {profileOpen && (
                <div className="cp-profile-dropdown">

                  <div className="cp-profile-dropdown-header">
                    <strong>{displayName}</strong>
                    <small>{user.email}</small>
                  </div>

                  <button
                    type="button"
                    onClick={handleProfile}
                  >
                    <UserRound size={17} />
                    My Profile
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('seller-dashboard')}
                  >
                    <LayoutDashboard size={17} />
                    My Dashboard
                  </button>

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => navigate('admin')}
                    >
                      <ShieldCheck size={17} />
                      Administration
                    </button>
                  )}

                  <div className="cp-dropdown-divider" />

                  <button
                    type="button"
                    className="cp-dropdown-logout"
                    onClick={() => {
                      setProfileOpen(false);
                      onSignOut();
                    }}
                  >
                    <LogOut size={17} />
                    Sign Out
                  </button>

                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="cp-button cp-button-primary cp-login-button"
              onClick={onSignIn}
            >
              <LogIn size={16} />
              Sign In
            </button>
          )}

          {/* MOBILE MENU BUTTON */}

          <button
            type="button"
            className="cp-mobile-menu-button"
            onClick={() => {
              setMobileOpen(!mobileOpen);
              setProfileOpen(false);
            }}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

        </div>
      </div>

      {/* MOBILE NAVIGATION */}

      {mobileOpen && (
        <div className="cp-mobile-menu">

          <div className="cp-mobile-menu-inner">

            {navigationItems.map(item => {
              const Icon = item.icon;

              return (
                <button
                  key={item.page}
                  type="button"
                  className={`cp-mobile-nav-link ${
                    activePage === item.page ? 'active' : ''
                  }`}
                  onClick={() => navigate(item.page)}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}

            {isAdmin && (
              <button
                type="button"
                className={`cp-mobile-nav-link ${
                  activePage === 'admin' ? 'active' : ''
                }`}
                onClick={() => navigate('admin')}
              >
                <ShieldCheck size={19} />
                <span>Administration</span>
              </button>
            )}

            <div className="cp-mobile-menu-divider" />

            {user ? (
              <>
                <button
                  type="button"
                  className="cp-mobile-nav-link"
                  onClick={handleNotifications}
                >
                  <Bell size={19} />
                  <span>Notifications</span>

                  {unreadCount > 0 && (
                    <span className="cp-mobile-count">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  className="cp-mobile-nav-link"
                  onClick={handleProfile}
                >
                  <UserRound size={19} />
                  <span>My Profile</span>
                </button>

                <button
                  type="button"
                  className="cp-mobile-nav-link cp-mobile-logout"
                  onClick={() => {
                    setMobileOpen(false);
                    onSignOut();
                  }}
                >
                  <LogOut size={19} />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                className="cp-button cp-button-primary cp-mobile-login"
                onClick={() => {
                  setMobileOpen(false);
                  onSignIn();
                }}
              >
                <LogIn size={18} />
                Sign In
              </button>
            )}

          </div>
        </div>
      )}

    </header>
  );
};

export default Navbar;