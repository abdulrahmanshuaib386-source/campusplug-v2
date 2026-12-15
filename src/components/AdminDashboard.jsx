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
  ChevronDown,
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
  FileText,
  ShieldAlert,
  ArrowUpRight,
  Filter
} from 'lucide-react';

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
    {
      id: 'overview',
      label: 'Executive Overview',
      icon: LayoutDashboard
    },
    {
      id: 'users',
      label: 'User Directory',
      icon: Users
    },
    {
      id: 'listings',
      label: 'Listing Management',
      icon: Package
    },
    {
      id: 'reports',
      label: 'Reports & Complaints',
      icon: Flag
    },
    {
      id: 'analytics',
      label: 'Platform Analytics',
      icon: BarChart3
    },
    {
      id: 'controls',
      label: 'Administrative Controls',
      icon: Settings
    }
  ];

  const pendingReports = reports.filter(
    report =>
      String(report.status || 'pending').toLowerCase() ===
      'pending'
  );

  const resolvedReports = reports.filter(
    report =>
      String(report.status || '').toLowerCase() ===
      'resolved'
  );

  const activeListings = listings.filter(
    listing =>
      String(listing.status || 'active').toLowerCase() ===
      'active'
  );

  const recentUsers = useMemo(() => {
    return [...users]
      .sort(
        (a, b) =>
          new Date(b.created_at || 0) -
          new Date(a.created_at || 0)
      )
      .slice(0, 5);
  }, [users]);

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
      const matchesSearch = [
        listing.title,
        listing.category,
        listing.location,
        listing.seller_name
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query);

      const status = String(
        listing.status || 'active'
      ).toLowerCase();

      const matchesFilter =
        listingFilter === 'all' ||
        status === listingFilter;

      return matchesSearch && matchesFilter;
    });
  }, [listings, searchTerm, listingFilter]);

  const filteredReports = useMemo(() => {
    const query = searchTerm.toLowerCase().trim();

    return reports.filter(report => {
      const matchesSearch = [
        report.reason,
        report.details,
        report.status,
        report.listing?.title
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(query);

      const status = String(
        report.status || 'pending'
      ).toLowerCase();

      const matchesFilter =
        reportFilter === 'all' ||
        status === reportFilter;

      return matchesSearch && matchesFilter;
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

  const formatPrice = price => {
    return `₦${Number(price || 0).toLocaleString('en-NG')}`;
  };

  const selectSection = section => {
    setActiveSection(section);
    setSearchTerm('');
    setSidebarOpen(false);
  };

  const renderPageTitle = () => {
    const current = navigation.find(
      item => item.id === activeSection
    );

    return current?.label || 'Administration';
  };

  const renderStatCard = (
    title,
    value,
    description,
    Icon,
    variant
  ) => (
    <div className={`cp-admin-stat cp-admin-stat-${variant}`}>
      <div className="cp-admin-stat-top">
        <span>{title}</span>

        <div className="cp-admin-stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <strong className="cp-admin-stat-value">
        {value.toLocaleString()}
      </strong>

      <span className="cp-admin-stat-description">
        {description}
      </span>
    </div>
  );

  // ================= OVERVIEW =================

  const renderOverview = () => (
    <>
      <div className="cp-admin-welcome">
        <div>
          <span className="cp-admin-eyebrow">
            CAMPUSPLUG MANAGEMENT
          </span>

          <h2>Good day, {adminName}.</h2>

          <p>
            Here's an overview of your marketplace operations.
          </p>
        </div>

        <div className="cp-admin-date">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString(undefined, {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          })}
        </div>
      </div>

      <div className="cp-admin-stats">

        {renderStatCard(
          'Total Users',
          users.length,
          'Registered accounts',
          Users,
          'green'
        )}

        {renderStatCard(
          'Total Listings',
          listings.length,
          'Marketplace products',
          Package,
          'blue'
        )}

        {renderStatCard(
          'Active Listings',
          activeListings.length,
          'Currently available',
          ShoppingBag,
          'gold'
        )}

        {renderStatCard(
          'Pending Reports',
          pendingReports.length,
          'Require attention',
          Flag,
          'red'
        )}

      </div>

      <div className="cp-admin-content-grid">

        {/* RECENT USERS */}

        <section className="cp-admin-panel">
          <div className="cp-admin-panel-header">
            <div>
              <h3>Recently Registered</h3>
              <p>Latest student accounts</p>
            </div>

            <button
              type="button"
              onClick={() => selectSection('users')}
            >
              View all
              <ChevronRight size={15} />
            </button>
          </div>

          {recentUsers.length ? (
            <div className="cp-admin-activity-list">

              {recentUsers.map(person => (
                <div
                  className="cp-admin-activity-item"
                  key={person.id}
                >
                  <div className="cp-admin-user-avatar">
                    {(person.full_name || 'U')
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="cp-admin-activity-info">
                    <strong>
                      {person.full_name || 'Unnamed User'}
                    </strong>

                    <span>
                      {person.university || 'University not specified'}
                    </span>
                  </div>

                  <small>
                    {formatDate(person.created_at)}
                  </small>
                </div>
              ))}

            </div>
          ) : (
            <div className="cp-admin-empty">
              No registered users to display.
            </div>
          )}
        </section>

        {/* REPORT SUMMARY */}

        <section className="cp-admin-panel">
          <div className="cp-admin-panel-header">
            <div>
              <h3>Moderation Overview</h3>
              <p>Marketplace safety monitoring</p>
            </div>

            <ShieldAlert size={20} />
          </div>

          <div className="cp-admin-report-summary">

            <div>
              <span className="cp-admin-summary-icon warning">
                <Clock size={19} />
              </span>

              <div>
                <strong>{pendingReports.length}</strong>
                <span>Pending reports</span>
              </div>
            </div>

            <div>
              <span className="cp-admin-summary-icon success">
                <CheckCircle size={19} />
              </span>

              <div>
                <strong>{resolvedReports.length}</strong>
                <span>Resolved reports</span>
              </div>
            </div>

          </div>

          <button
            type="button"
            className="cp-admin-panel-action"
            onClick={() => selectSection('reports')}
          >
            Review reported listings
            <ArrowUpRight size={16} />
          </button>
        </section>

      </div>

      {/* RECENT LISTINGS */}

      <section className="cp-admin-panel cp-admin-full-panel">

        <div className="cp-admin-panel-header">
          <div>
            <h3>Recent Marketplace Listings</h3>
            <p>Latest products submitted by students</p>
          </div>

          <button
            type="button"
            onClick={() => selectSection('listings')}
          >
            Manage listings
            <ChevronRight size={15} />
          </button>
        </div>

        {listings.length ? (
          <div className="cp-admin-table-wrap">
            <table className="cp-admin-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {listings.slice(0, 5).map(listing => (
                  <tr key={listing.id}>
                    <td>{listing.title}</td>
                    <td>{listing.category || 'Other'}</td>
                    <td>{formatPrice(listing.price)}</td>
                    <td>
                      <span className="cp-admin-status active">
                        {listing.status || 'Active'}
                      </span>
                    </td>
                    <td>{formatDate(listing.created_at)}</td>
                    <td>
                      <button
                        type="button"
                        className="cp-admin-icon-action"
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
          <div className="cp-admin-empty">
            No marketplace listings available.
          </div>
        )}

      </section>
    </>
  );

  // ================= USERS =================

  const renderUsers = () => (
    <section className="cp-admin-panel cp-admin-full-panel">

      <div className="cp-admin-panel-header">
        <div>
          <h3>Registered Users</h3>
          <p>Manage and review student accounts.</p>
        </div>

        <span className="cp-admin-count">
          {users.length} accounts
        </span>
      </div>

      <div className="cp-admin-table-wrap">
        <table className="cp-admin-table">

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
                  <div className="cp-admin-table-user">
                    <div className="cp-admin-user-avatar">
                      {(person.full_name || 'U')
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <strong>
                        {person.full_name || 'Unnamed User'}
                      </strong>

                      <small>
                        {person.email || person.id}
                      </small>
                    </div>
                  </div>
                </td>

                <td>
                  {person.university || 'Not specified'}
                </td>

                <td>
                  {person.whatsapp || 'Not provided'}
                </td>

                <td>
                  {formatDate(person.created_at)}
                </td>

                <td>
                  <button
                    type="button"
                    className="cp-admin-icon-action"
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
          <div className="cp-admin-empty">
            No matching users found.
          </div>
        )}
      </div>

    </section>
  );

  // ================= LISTINGS =================

  const renderListings = () => (
    <section className="cp-admin-panel cp-admin-full-panel">

      <div className="cp-admin-panel-header">
        <div>
          <h3>Marketplace Listings</h3>
          <p>Review and moderate products on CampusPlug.</p>
        </div>

        <span className="cp-admin-count">
          {listings.length} listings
        </span>
      </div>

      <div className="cp-admin-filter-row">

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

      <div className="cp-admin-table-wrap">
        <table className="cp-admin-table">

          <thead>
            <tr>
              <th>Listing</th>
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
                  <div className="cp-admin-product">
                    {listing.image_url ? (
                      <img
                        src={listing.image_url}
                        alt={listing.title}
                      />
                    ) : (
                      <div className="cp-admin-product-placeholder">
                        <Package size={18} />
                      </div>
                    )}

                    <strong>{listing.title}</strong>
                  </div>
                </td>

                <td>{listing.category || 'Other'}</td>

                <td>
                  <span className="cp-admin-location">
                    <MapPin size={13} />
                    {listing.location || 'Not specified'}
                  </span>
                </td>

                <td>{formatPrice(listing.price)}</td>

                <td>
                  <span className="cp-admin-status active">
                    {listing.status || 'Active'}
                  </span>
                </td>

                <td>
                  <div className="cp-admin-actions">

                    <button
                      type="button"
                      className="cp-admin-icon-action"
                      onClick={() => onViewListing(listing)}
                      aria-label="View listing"
                    >
                      <Eye size={15} />
                    </button>

                    <button
                      type="button"
                      className="cp-admin-icon-action danger"
                      onClick={() => onRemoveListing(listing)}
                      aria-label="Remove listing"
                    >
                      <Trash2 size={15} />
                    </button>

                  </div>
                </td>

              </tr>
            ))}
          </tbody>

        </table>

        {!filteredListings.length && (
          <div className="cp-admin-empty">
            No matching listings found.
          </div>
        )}
      </div>

    </section>
  );

  // ================= REPORTS =================

  const renderReports = () => (
    <section className="cp-admin-panel cp-admin-full-panel">

      <div className="cp-admin-panel-header">
        <div>
          <h3>Reports & Complaints</h3>
          <p>Review issues reported by marketplace users.</p>
        </div>

        <span className="cp-admin-count warning">
          {pendingReports.length} pending
        </span>
      </div>

      <div className="cp-admin-filter-row">

        <select
          value={reportFilter}
          onChange={event => setReportFilter(event.target.value)}
        >
          <option value="all">All reports</option>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="reviewing">Reviewing</option>
        </select>

      </div>

      <div className="cp-admin-reports-list">

        {filteredReports.map(report => (
          <article
            className="cp-admin-report-card"
            key={report.id}
          >

            <div className="cp-admin-report-heading">

              <div className="cp-admin-report-icon">
                <AlertTriangle size={19} />
              </div>

              <div>
                <h4>
                  {report.reason || 'Reported listing'}
                </h4>

                <span>
                  Submitted {formatDate(report.created_at)}
                </span>
              </div>

              <span className="cp-admin-status pending">
                {report.status || 'Pending'}
              </span>

            </div>

            <p>
              {report.details || 'No additional details provided.'}
            </p>

            {report.listing?.title && (
              <div className="cp-admin-reported-product">
                <Package size={15} />
                {report.listing.title}
              </div>
            )}

            <div className="cp-admin-report-actions">

              {report.listing && (
                <button
                  type="button"
                  onClick={() => onViewListing(report.listing)}
                >
                  <Eye size={15} />
                  View listing
                </button>
              )}

              {String(report.status || 'pending').toLowerCase() !==
                'resolved' && (
                <button
                  type="button"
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
    type="button"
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
  <div className="cp-admin-empty">
    No reports match your selection.
  </div>
)}

</div>

</section>
);

// ================= ANALYTICS =================

const renderAnalytics = () => {
  const categoryCounts = listings.reduce((counts, listing) => {
    const category = listing.category || 'Other';
    counts[category] = (counts[category] || 0) + 1;
    return counts;
  }, {});

  const sortedCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1]);

  const maxCategoryCount = Math.max(
    ...sortedCategories.map(item => item[1]),
    1
  );

  return (
    <>
      <div className="cp-admin-stats">
        {renderStatCard(
          'Registered Users',
          users.length,
          'Total available records',
          Users,
          'green'
        )}

        {renderStatCard(
          'Marketplace Listings',
          listings.length,
          'Total product records',
          Package,
          'blue'
        )}

        {renderStatCard(
          'Active Products',
          activeListings.length,
          'Currently active listings',
          ShoppingBag,
          'gold'
        )}

        {renderStatCard(
          'Resolved Reports',
          resolvedReports.length,
          'Moderation records',
          CheckCircle,
          'green'
        )}
      </div>

      <section className="cp-admin-panel cp-admin-full-panel">
        <div className="cp-admin-panel-header">
          <div>
            <h3>Category Distribution</h3>
            <p>Listings grouped by their categories.</p>
          </div>
          <BarChart3 size={21} />
        </div>

        {sortedCategories.length ? (
          <div className="cp-admin-category-analytics">
            {sortedCategories.map(([category, count]) => (
              <div
                className="cp-admin-category-row"
                key={category}
              >
                <div className="cp-admin-category-label">
                  <strong>{category}</strong>
                  <span>{count} listings</span>
                </div>

                <div className="cp-admin-progress-track">
                  <div
                    className="cp-admin-progress-bar"
                    style={{
                      width: `${(count / maxCategoryCount) * 100}%`
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="cp-admin-empty">
            Category analytics will appear when listings exist.
          </div>
        )}
      </section>
    </>
  );
};

// ================= CONTROLS =================

const renderControls = () => (
  <section className="cp-admin-panel cp-admin-full-panel">
    <div className="cp-admin-panel-header">
      <div>
        <h3>Administrative Controls</h3>
        <p>
          Administrator account and platform access information.
        </p>
      </div>
      <ShieldCheck size={23} />
    </div>

    <div className="cp-admin-control-card">
      <div className="cp-admin-control-icon">
        <UserRound size={23} />
      </div>
      <div>
        <strong>Administrator Account</strong>
        <p>{user?.email || 'Administrator account'}</p>
      </div>
    </div>

    <div className="cp-admin-control-card">
      <div className="cp-admin-control-icon">
        <ShieldCheck size={23} />
      </div>
      <div>
        <strong>Administrative Access</strong>
        <p>
          This dashboard is intended for authorized
          CampusPlug administrators.
        </p>
      </div>
    </div>

    <div className="cp-admin-control-card">
      <div className="cp-admin-control-icon">
        <Activity size={23} />
      </div>
      <div>
        <strong>Data Overview</strong>
        <p>
          User, listing and report information displayed here
          comes from the existing application data.
        </p>
      </div>
    </div>

    <div className="cp-admin-control-warning">
      <AlertTriangle size={19} />
      <p>
        Changes to administrator permissions, platform
        configuration and audit logging require verified
        backend support. They are not modified by this interface.
      </p>
    </div>
  </section>
);

// ================= PAGE CONTENT =================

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

    case 'overview':
    default:
      return renderOverview();
  }
};

return (
  <div className="cp-admin-layout">

    {/* MOBILE OVERLAY */}

    {sidebarOpen && (
      <button
        type="button"
        className="cp-admin-overlay"
        onClick={() => setSidebarOpen(false)}
        aria-label="Close administration menu"
      />
    )}

    {/* SIDEBAR */}

    <aside
      className={`cp-admin-sidebar ${
        sidebarOpen ? 'open' : ''
      }`}
    >
      <div className="cp-admin-brand">
        <div className="cp-admin-brand-mark">
          <ShieldCheck size={23} />
        </div>

        <div>
          <strong>CampusPlug</strong>
          <span>ADMINISTRATION</span>
        </div>

        <button
          type="button"
          className="cp-admin-close-menu"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      <div className="cp-admin-sidebar-label">
        MANAGEMENT
      </div>

      <nav className="cp-admin-nav">
        {navigation.map(item => {
          const Icon = item.icon;

          return (
            <button
              type="button"
              key={item.id}
              className={`cp-admin-nav-item ${
                activeSection === item.id ? 'active' : ''
              }`}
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

      <div className="cp-admin-sidebar-footer">
        <div className="cp-admin-sidebar-user">
          <div className="cp-admin-user-avatar">
            {adminName.charAt(0).toUpperCase()}
          </div>

          <div>
            <strong>{adminName}</strong>
            <span>Administrator</span>
          </div>
        </div>

        <button
          type="button"
          className="cp-admin-back-button"
          onClick={() => onNavigate('home')}
        >
          <ShoppingBag size={16} />
          Back to Marketplace
        </button>

        <button
          type="button"
          className="cp-admin-signout"
          onClick={onSignOut}
        >
          Sign Out
        </button>
      </div>
    </aside>

    {/* MAIN CONTENT */}

    <main className="cp-admin-main">
      <header className="cp-admin-topbar">
        <div className="cp-admin-topbar-left">
          <button
            type="button"
            className="cp-admin-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open administration menu"
          >
            <Menu size={21} />
          </button>

          <div>
            <span>CampusPlug NG / Administration</span>
            <h1>{renderPageTitle()}</h1>
          </div>
        </div>

        <div className="cp-admin-topbar-actions">
          <div className="cp-admin-secure-label">
            <span />
            Secure Admin
          </div>

          <button
            type="button"
            className="cp-admin-refresh"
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

      {/* SEARCH BAR */}

      {['users', 'listings', 'reports'].includes(activeSection) && (
        <div className="cp-admin-search-bar">
          <Search size={18} />

          <input
            type="search"
            placeholder={`Search ${activeSection}...`}
            value={searchTerm}
            onChange={event => setSearchTerm(event.target.value)}
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      <div className="cp-admin-page-content">
        {loading && (
          <div className="cp-admin-loading">
            <RefreshCw size={18} className="spinning" />
            Updating administration data...
          </div>
        )}

        {renderContent()}
      </div>

      <footer className="cp-admin-footer">
        <span>CampusPlug NG Administration</span>
        <span>Management Centre</span>
      </footer>
    </main>
  </div>
);
};

export default AdminDashboard;