import React, { useMemo, useState } from 'react';
import {
  LayoutDashboard,
  Users,
  Package,
  Flag,
  BarChart3,
  Settings,
  ShieldCheck,
  Search,
  RefreshCw,
  Menu,
  X,
  ChevronRight,
  Eye,
  Trash2,
  CheckCircle,
  Clock,
  AlertTriangle,
  TrendingUp,
  ShoppingBag,
  UserRound,
  MapPin,
  CalendarDays,
  Activity,
  ArrowUpRight,
  Filter,
  Store,
  LogOut,
  Home,
  ShieldAlert
} from 'lucide-react';

import './AdminDashboard.css';

const AdminDashboard = ({
  user = null,
  users = [],
  listings = [],
  reports = [],
  loading = false,
  onRefresh = () => {},
  onViewUser = () => {},
  onViewListing = () => {},
  onRemoveListing = () => {},
  onUpdateReport = () => {},
  onNavigate = () => {},
  onSignOut = () => {}
}) => {
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [reportFilter, setReportFilter] = useState('all');
  const [listingFilter, setListingFilter] = useState('all');

  const adminName =
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Administrator';

  const navigation = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'listings', label: 'Listings', icon: Package },
    { id: 'reports', label: 'Reports & Complaints', icon: Flag },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'controls', label: 'Settings', icon: Settings }
  ];

  const pendingReports = reports.filter(
    report =>
      String(report.status || 'pending').toLowerCase() === 'pending'
  );

  const resolvedReports = reports.filter(
    report =>
      String(report.status || '').toLowerCase() === 'resolved'
  );

  const activeListings = listings.filter(
    listing =>
      String(listing.status || 'active').toLowerCase() === 'active'
  );

  const recentUsers = useMemo(
    () =>
      [...users]
        .sort(
          (a, b) =>
            new Date(b.created_at || 0) -
            new Date(a.created_at || 0)
        )
        .slice(0, 5),
    [users]
  );

  const recentListings = useMemo(
    () =>
      [...listings]
        .sort(
          (a, b) =>
            new Date(b.created_at || 0) -
            new Date(a.created_at || 0)
        )
        .slice(0, 5),
    [listings]
  );

  const filteredUsers = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return users.filter(person => {
      const searchable = [
        person.full_name,
        person.email,
        person.university,
        person.whatsapp
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchable.includes(query);
    });
  }, [users, searchTerm]);

  const filteredListings = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return listings.filter(listing => {
      const searchable = [
        listing.title,
        listing.category,
        listing.location,
        listing.seller_name
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const status = String(
        listing.status || 'active'
      ).toLowerCase();

      return (
        searchable.includes(query) &&
        (listingFilter === 'all' || status === listingFilter)
      );
    });
  }, [listings, searchTerm, listingFilter]);

  const filteredReports = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return reports.filter(report => {
      const searchable = [
        report.reason,
        report.details,
        report.status,
        report.listing?.title
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const status = String(
        report.status || 'pending'
      ).toLowerCase();

      return (
        searchable.includes(query) &&
        (reportFilter === 'all' || status === reportFilter)
      );
    });
  }, [reports, searchTerm, reportFilter]);

  const formatDate = date => {
    if (!date) return 'Not available';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return 'Not available';
    }

    return parsed.toLocaleDateString();
  };

  const formatPrice = price =>
    `₦${Number(price || 0).toLocaleString('en-NG')}`;

  const selectSection = section => {
    setActiveSection(section);
    setSearchTerm('');
    setSidebarOpen(false);
  };

  const pageTitle =
    navigation.find(item => item.id === activeSection)?.label ||
    'Administration';

  const renderStat = (title, value, description, Icon, variant) => (
    <article className={`cp-admin2-stat ${variant}`}>
      <div className="cp-admin2-stat-heading">
        <span>{title}</span>
        <div className="cp-admin2-stat-icon">
          <Icon size={21} />
        </div>
      </div>

      <strong>{value.toLocaleString()}</strong>
      <small>{description}</small>
    </article>
  );

  // DASHBOARD

  const renderOverview = () => (
    <>
      <section className="cp-admin2-welcome">
        <div>
          <span className="cp-admin2-eyebrow">
            CAMPUSPLUG MANAGEMENT CENTRE
          </span>

          <h2>Welcome back, {adminName}.</h2>

          <p>
            Here's what's happening across your marketplace.
          </p>
        </div>

        <div className="cp-admin2-date">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          })}
        </div>
      </section>

      <section className="cp-admin2-stats">
        {renderStat(
          'Total Users',
          users.length,
          'Registered accounts',
          Users,
          'emerald'
        )}

        {renderStat(
          'Total Listings',
          listings.length,
          'Marketplace products',
          Package,
          'blue'
        )}

        {renderStat(
          'Active Listings',
          activeListings.length,
          'Currently available',
          ShoppingBag,
          'gold'
        )}

        {renderStat(
          'Pending Reports',
          pendingReports.length,
          'Require attention',
          Flag,
          'red'
        )}
      </section>

      <section className="cp-admin2-dashboard-grid">

        {/* PLATFORM OVERVIEW */}

        <article className="cp-admin2-panel cp-admin2-platform">
          <div className="cp-admin2-panel-heading">
            <div>
              <span className="cp-admin2-eyebrow">
                PLATFORM OVERVIEW
              </span>
              <h3>Marketplace snapshot</h3>
              <p>Current records across your platform.</p>
            </div>

            <Activity size={21} />
          </div>

          <div className="cp-admin2-overview-list">
            <div>
              <span className="cp-admin2-overview-icon">
                <Users size={19} />
              </span>
              <div>
                <strong>Registered users</strong>
                <small>All available user records</small>
              </div>
              <b>{users.length.toLocaleString()}</b>
            </div>

            <div>
              <span className="cp-admin2-overview-icon">
                <ShoppingBag size={19} />
              </span>
              <div>
                <strong>Active listings</strong>
                <small>Products currently available</small>
              </div>
              <b>{activeListings.length.toLocaleString()}</b>
            </div>

            <div>
              <span className="cp-admin2-overview-icon">
                <CheckCircle size={19} />
              </span>
              <div>
                <strong>Resolved reports</strong>
                <small>Moderation records resolved</small>
              </div>
              <b>{resolvedReports.length.toLocaleString()}</b>
            </div>

            <div>
              <span className="cp-admin2-overview-icon warning">
                <AlertTriangle size={19} />
              </span>
              <div>
                <strong>Pending reports</strong>
                <small>Reports awaiting attention</small>
              </div>
              <b>{pendingReports.length.toLocaleString()}</b>
            </div>
          </div>
        </article>

        {/* QUICK ACTIONS */}

        <article className="cp-admin2-panel cp-admin2-quick">
          <div className="cp-admin2-panel-heading">
            <div>
              <span className="cp-admin2-eyebrow">
                ADMINISTRATION
              </span>
              <h3>Quick Actions</h3>
              <p>Jump directly to a management section.</p>
            </div>
          </div>

          <button onClick={() => selectSection('users')}>
            <span><Users size={19} /></span>
            <div>
              <strong>Manage Users</strong>
              <small>Review registered accounts</small>
            </div>
            <ChevronRight size={17} />
          </button>

          <button onClick={() => selectSection('listings')}>
            <span><Package size={19} /></span>
            <div>
              <strong>Review Listings</strong>
              <small>Manage marketplace products</small>
            </div>
            <ChevronRight size={17} />
          </button>

          <button onClick={() => selectSection('reports')}>
            <span><Flag size={19} /></span>
            <div>
              <strong>Review Reports</strong>
              <small>{pendingReports.length} pending reports</small>
            </div>
            <ChevronRight size={17} />
          </button>

          <button onClick={() => selectSection('analytics')}>
            <span><BarChart3 size={19} /></span>
            <div>
              <strong>Platform Analytics</strong>
              <small>Explore marketplace categories</small>
            </div>
            <ChevronRight size={17} />
          </button>
        </article>

      </section>

      {/* RECENT USERS */}

      <section className="cp-admin2-panel">
        <div className="cp-admin2-panel-heading">
          <div>
            <span className="cp-admin2-eyebrow">
              COMMUNITY
            </span>
            <h3>Recently Registered Users</h3>
            <p>Latest student accounts on CampusPlug.</p>
          </div>

          <button
            className="cp-admin2-text-action"
            onClick={() => selectSection('users')}
          >
            View all <ArrowUpRight size={16} />
          </button>
        </div>

        {recentUsers.length ? (
          <div className="cp-admin2-user-list">
            {recentUsers.map(person => (
              <button
                type="button"
                className="cp-admin2-user-row"
                key={person.id}
                onClick={() => onViewUser(person)}
              >
                <div className="cp-admin2-avatar">
                  {(person.full_name || 'U')
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div>
                  <strong>
                    {person.full_name || 'Unnamed User'}
                  </strong>
                  <small>
                    {person.university || 'University not specified'}
                  </small>
                </div>

                <span>{formatDate(person.created_at)}</span>
                <Eye size={16} />
              </button>
            ))}
          </div>
        ) : (
          <div className="cp-admin2-empty">
            No registered users to display.
          </div>
        )}
      </section>

      {/* RECENT LISTINGS */}

      <section className="cp-admin2-panel">
        <div className="cp-admin2-panel-heading">
          <div>
            <span className="cp-admin2-eyebrow">
              MARKETPLACE ACTIVITY
            </span>
            <h3>Recent Listings</h3>
            <p>Latest products submitted by students.</p>
          </div>

          <button
            className="cp-admin2-text-action"
            onClick={() => selectSection('listings')}
          >
            Manage listings <ArrowUpRight size={16} />
          </button>
        </div>

        {recentListings.length ? (
          <div className="cp-admin2-table-wrap">
            <table className="cp-admin2-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {recentListings.map(listing => (
                  <tr key={listing.id}>
                    <td>
                      <strong>{listing.title}</strong>
                    </td>
                    <td>{listing.category || 'Other'}</td>
                    <td>{formatPrice(listing.price)}</td>
                    <td>
                      <span className="cp-admin2-status">
                        {listing.status || 'Active'}
                      </span>
                    </td>
                    <td>{formatDate(listing.created_at)}</td>
                    <td>
                      <button
                        className="cp-admin2-icon-action"
                        onClick={() => onViewListing(listing)}
                        aria-label="View listing"
                      >
                        <Eye size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="cp-admin2-empty">
            No marketplace listings available.
          </div>
        )}
      </section>

      {/* PROMOTIONAL ADMIN CARD */}

      <section className="cp-admin2-promo">
        <div className="cp-admin2-promo-icon">
          <ShieldCheck size={31} />
        </div>

        <div>
          <span>THE CAMPUSPLUG MISSION</span>
          <h3>Connecting campus communities.</h3>
          <p>
            Manage your marketplace, support students and
            help maintain a trusted campus trading environment.
          </p>
        </div>

        <div className="cp-admin2-promo-mark">
          CAMPUSPLUG
          <strong>ADMIN</strong>
        </div>
      </section>
    </>
  );

  // USERS

  const renderUsers = () => (
    <section className="cp-admin2-panel">
      <div className="cp-admin2-panel-heading">
        <div>
          <span className="cp-admin2-eyebrow">COMMUNITY MANAGEMENT</span>
          <h3>User Directory</h3>
          <p>Review and inspect registered student accounts.</p>
        </div>

        <span className="cp-admin2-count">
          {users.length} users
        </span>
      </div>

      <div className="cp-admin2-table-wrap">
        <table className="cp-admin2-table">
          <thead>
            <tr>
              <th>User</th>
              <th>University</th>
              <th>WhatsApp</th>
              <th>Joined</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map(person => (
              <tr key={person.id}>
                <td>
                  <div className="cp-admin2-table-user">
                    <div className="cp-admin2-avatar">
                      {(person.full_name || 'U')
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                    <div>
                      <strong>
                        {person.full_name || 'Unnamed User'}
                      </strong>
                      <small>{person.email || person.id}</small>
                    </div>
                  </div>
                </td>

                <td>{person.university || 'Not specified'}</td>
                <td>{person.whatsapp || 'Not provided'}</td>
                <td>{formatDate(person.created_at)}</td>

                <td>
                  <button
                    className="cp-admin2-icon-action"
                    onClick={() => onViewUser(person)}
                    aria-label="View user"
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!filteredUsers.length && (
          <div className="cp-admin2-empty">
            No matching users found.
          </div>
        )}
      </div>
    </section>
  );

  // LISTINGS

  const renderListings = () => (
    <section className="cp-admin2-panel">
      <div className="cp-admin2-panel-heading">
        <div>
          <span className="cp-admin2-eyebrow">MARKETPLACE MANAGEMENT</span>
          <h3>Listing Management</h3>
          <p>Review, inspect and moderate marketplace listings.</p>
        </div>

        <span className="cp-admin2-count">
          {listings.length} listings
        </span>
      </div>

      <div className="cp-admin2-filter">
        <Filter size={16} />

        <select
          value={listingFilter}
          onChange={event => setListingFilter(event.target.value)}
        >
          <option value="all">All listings</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="removed">Removed</option>
        </select>
      </div>

      <div className="cp-admin2-table-wrap">
        <table className="cp-admin2-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Location</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredListings.map(listing => (
              <tr key={listing.id}>
                <td>
                  <div className="cp-admin2-product">
                    {listing.image_url ? (
                      <img src={listing.image_url} alt={listing.title} />
                    ) : (
                      <Package size={20} />
                    )}
                    <strong>{listing.title}</strong>
                  </div>
                </td>

                <td>{listing.category || 'Other'}</td>

                <td>
                  <span className="cp-admin2-location">
                    <MapPin size={13} />
                    {listing.location || 'Not specified'}
                  </span>
                </td>

                <td>{formatPrice(listing.price)}</td>

                <td>
                  <span className="cp-admin2-status">
                    {listing.status || 'Active'}
                  </span>
                </td>

                <td>
                  <div className="cp-admin2-actions">
                    <button
                      className="cp-admin2-icon-action"
                      onClick={() => onViewListing(listing)}
                      aria-label="View listing"
                    >
                      <Eye size={16} />
                    </button>

                    <button
                      className="cp-admin2-icon-action danger"
                      onClick={() => onRemoveListing(listing)}
                      aria-label="Remove listing"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!filteredListings.length && (
          <div className="cp-admin2-empty">
            No matching listings found.
          </div>
        )}
      </div>
    </section>
  );

  // REPORTS

  const renderReports = () => (
    <section className="cp-admin2-panel">
      <div className="cp-admin2-panel">
      <div className="cp-admin2-panel-heading">
        <div>
          <span className="cp-admin2-eyebrow">SAFETY & MODERATION</span>
          <h3>Reports & Complaints</h3>
          <p>Review issues submitted by marketplace users.</p>
        </div>

        <span className="cp-admin2-count warning">
          {pendingReports.length} pending
        </span>
      </div>

      <div className="cp-admin2-filter">
        <Filter size={16} />

        <select
          value={reportFilter}
          onChange={event => setReportFilter(event.target.value)}
        >
          <option value="all">All reports</option>
          <option value="pending">Pending</option>
          <option value="reviewing">Reviewing</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      <div className="cp-admin2-report-list">
        {filteredReports.map(report => (
          <article className="cp-admin2-report" key={report.id}>
            <div className="cp-admin2-report-heading">
              <span className="cp-admin2-report-icon">
                <AlertTriangle size={20} />
              </span>

              <div>
                <h4>{report.reason || 'Reported listing'}</h4>
                <small>
                  Submitted {formatDate(report.created_at)}
                </small>
              </div>

              <span className="cp-admin2-status warning">
                {report.status || 'Pending'}
              </span>
            </div>

            <p>
              {report.details || 'No additional details provided.'}
            </p>

            {report.listing?.title && (
              <div className="cp-admin2-reported-product">
                <Package size={15} />
                {report.listing.title}
              </div>
            )}

            <div className="cp-admin2-report-actions">
              {report.listing && (
                <button onClick={() => onViewListing(report.listing)}>
                  <Eye size={15} />
                  View listing
                </button>
              )}

              {String(report.status || 'pending').toLowerCase() !==
                'resolved' && (
                <button
                  className="resolve"
                  onClick={() => onUpdateReport(report, 'resolved')}
                >
                  <CheckCircle size={15} />
                  Mark resolved
                </button>
              )}

              {String(report.status || '').toLowerCase() !==
                'reviewing' && (
                <button
                  onClick={() => onUpdateReport(report, 'reviewing')}
                >
                  <Clock size={15} />
                  Mark reviewing
                </button>
              )}
            </div>
          </article>
        ))}

        {!filteredReports.length && (
          <div className="cp-admin2-empty">
            No reports match your selection.
          </div>
        )}
      </div>
    </section>
  );

  // ANALYTICS

  const renderAnalytics = () => {
    const categoryCounts = listings.reduce((counts, listing) => {
      const category = listing.category || 'Other';
      counts[category] = (counts[category] || 0) + 1;
      return counts;
    }, {});

    const sortedCategories = Object.entries(categoryCounts)
      .sort((a, b) => b[1] - a[1]);

    const maxCount = Math.max(
      ...sortedCategories.map(item => item[1]),
      1
    );

    return (
      <>
        <section className="cp-admin2-stats">
          {renderStat('Total Users', users.length, 'Registered accounts', Users, 'emerald')}
          {renderStat('Total Listings', listings.length, 'Product records', Package, 'blue')}
          {renderStat('Active Listings', activeListings.length, 'Available products', ShoppingBag, 'gold')}
          {renderStat('Resolved Reports', resolvedReports.length, 'Resolved reports', CheckCircle, 'emerald')}
        </section>

        <section className="cp-admin2-panel">
          <div className="cp-admin2-panel-heading">
            <div>
              <span className="cp-admin2-eyebrow">MARKETPLACE INSIGHTS</span>
              <h3>Category Distribution</h3>
              <p>Listings grouped by their categories.</p>
            </div>
            <BarChart3 size={23} />
          </div>

          {sortedCategories.length ? (
            <div className="cp-admin2-category-list">
              {sortedCategories.map(([category, count]) => (
                <div key={category}>
                  <div className="cp-admin2-category-label">
                    <strong>{category}</strong>
                    <span>{count} listings</span>
                  </div>

                  <div className="cp-admin2-progress">
                    <span
                      style={{
                        width: `${(count / maxCount) * 100}%`
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="cp-admin2-empty">
              Analytics will appear when listings exist.
            </div>
          )}
        </section>
      </>
    );
  };

  // ADMIN SETTINGS

  const renderControls = () => (
    <section className="cp-admin2-panel">
      <div className="cp-admin2-panel-heading">
        <div>
          <span className="cp-admin2-eyebrow">ADMINISTRATION</span>
          <h3>Administrative Settings</h3>
          <p>Administrator account and access information.</p>
        </div>
        <ShieldCheck size={24} />
      </div>

      <div className="cp-admin2-setting-row">
        <span><UserRound size={20} /></span>
        <div>
          <strong>Administrator Account</strong>
          <small>{user?.email || 'Administrator account'}</small>
        </div>
      </div>

      <div className="cp-admin2-setting-row">
        <span><ShieldCheck size={20} /></span>
        <div>
          <strong>Administrative Access</strong>
          <small>
            This dashboard is intended for authorized administrators.
          </small>
        </div>
      </div>

      <div className="cp-admin2-setting-row">
        <span><Activity size={20} /></span>
        <div>
          <strong>Platform Data</strong>
          <small>
            Dashboard information is supplied by the existing application.
          </small>
        </div>
      </div>

      <div className="cp-admin2-notice">
        <AlertTriangle size={19} />
        <p>
          Administrator permissions and platform configuration
          require verified backend support. This screen does not
          independently change those settings.
        </p>
      </div>
    </section>
  );

  const renderContent = () => {
    switch (activeSection) {
      case 'users':
        return renderUsers();
      case 'listings':
        return renderListings();
      case 'reports':
        return renderReports();
      case 'analytics':
        return renderAnalytics();
      case 'controls':
        return renderControls();
      default:
        return renderOverview();
    }
  };

  return (
    <div className="cp-admin2-layout">

      {sidebarOpen && (
        <button
          className="cp-admin2-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        />
      )}

      {/* SIDEBAR */}

      <aside className={`cp-admin2-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="cp-admin2-brand">
          <img
            src="/assets/logo/campusplug-icon.svg"
            alt=""
          />

          <div>
            <strong>CampusPlug</strong>
            <span>ADMINISTRATION</span>
          </div>

          <button
            className="cp-admin2-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <div className="cp-admin2-nav-label">
          WORKSPACE
        </div>

        <nav className="cp-admin2-nav">
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={
                  activeSection === item.id ? 'active' : ''
                }
                onClick={() => selectSection(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>

                {item.id === 'reports' &&
                  pendingReports.length > 0 && (
                    <small>{pendingReports.length}</small>
                  )}
              </button>
            );
          })}
        </nav>

        <div className="cp-admin2-sidebar-bottom">
          <div className="cp-admin2-admin-user">
            <div className="cp-admin2-avatar">
              {adminName.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{adminName}</strong>
              <span>Administrator</span>
            </div>
          </div>

          <button
            className="cp-admin2-back"
            onClick={() => onNavigate('home')}
          >
            <Home size={17} />
            Back to Marketplace
          </button>

          <button
            className="cp-admin2-logout"
            onClick={onSignOut}
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN */}

      <main className="cp-admin2-main">

        <header className="cp-admin2-topbar">
          <div className="cp-admin2-topbar-title">
            <button
              className="cp-admin2-menu"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span>CampusPlug / Administration</span>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <div className="cp-admin2-top-actions">
            <span className="cp-admin2-secure">
              <span />
              Secure Admin
            </span>

            <button
              className="cp-admin2-refresh"
              onClick={onRefresh}
              disabled={loading}
            >
              <RefreshCw
                size={16}
                className={loading ? 'spinning' : ''}
              />
              Refresh
            </button>
          </div>
        </header>

        {['users', 'listings', 'reports'].includes(activeSection) && (
          <div className="cp-admin2-search">
            <Search size={18} />

            <input
              type="search"
              placeholder={`Search ${activeSection}...`}
              value={searchTerm}
              onChange={event => setSearchTerm(event.target.value)}
            />

            {searchTerm && (
              <button onClick={() => setSearchTerm('')}>
                <X size={16} />
              </button>
            )}
          </div>
        )}

        <div className="cp-admin2-content">
          {loading && (
            <div className="cp-admin2-loading">
              <RefreshCw size={17} className="spinning" />
              Updating administration data...
            </div>
          )}

          {renderContent()}
        </div>

        <footer className="cp-admin2-footer">
          <span>© {new Date().getFullYear()} CampusPlug NG</span>
          <span>Administration Centre</span>
        </footer>

      </main>
    </div>
  );
};

export default AdminDashboard;