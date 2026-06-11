'use client';

import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  CalendarRange, 
  Truck, 
  Star, 
  RefreshCw, 
  Check, 
  X, 
  Play, 
  Plus, 
  Eye,
  Trash2
} from 'lucide-react';
import Sidebar from './components/Sidebar';
import StatCard from './components/StatCard';
import LineChart from './components/LineChart';
import { fetchDashboardStats, mockStats, Booking, DashboardStats } from './lib/api';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<DashboardStats>(mockStats);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  
  // Custom Product and Subscription lists for local simulation
  const [products, setProducts] = useState([
    { id: 'p1', name: 'Premium Car Wax', price: 24.99, stock: 50, category: 'Detailing' },
    { id: 'p2', name: 'Microfiber Towel Pack', price: 12.50, stock: 120, category: 'Accessories' },
    { id: 'p3', name: 'Interior Spray', price: 15.99, stock: 75, category: 'Cleaning' }
  ]);
  
  const [bundles, setBundles] = useState([
    { id: 'sub1', name: 'Silver Wash Bundle', price: 49.99, washesCount: 4, validityDays: 30 },
    { id: 'sub2', name: 'Gold Wash Bundle', price: 89.99, washesCount: 8, validityDays: 30 },
    { id: 'sub3', name: 'Platinum Unlimited Bundle', price: 149.99, washesCount: 999, validityDays: 30 }
  ]);

  // Form States
  const [newProdName, setNewProdName] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdStock, setNewProdStock] = useState('');
  
  const [newSubName, setNewSubName] = useState('');
  const [newSubPrice, setNewSubPrice] = useState('');
  const [newSubWashes, setNewSubWashes] = useState('');

  // Fetch Stats on mount
  const loadData = async () => {
    setLoading(true);
    const serverStats = await fetchDashboardStats();
    setStats(serverStats);
    
    // Check if live server is reachable
    try {
      const ping = await fetch('http://localhost:4000/auth/profile');
      setIsOnline(true);
    } catch {
      setIsOnline(false);
    }
    setTimeout(() => setLoading(false), 500);
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update Booking Status locally or via API
  const updateBookingStatus = (id: string, newStatus: Booking['status']) => {
    // 1. Update list in stats
    const updatedBookings = stats.recentBookings.map(b => {
      if (b.id === id) {
        return { ...b, status: newStatus };
      }
      return b;
    });

    // 2. Adjust revenue if marked completed
    let addedRev = 0;
    if (newStatus === 'COMPLETED') {
      const match = stats.recentBookings.find(b => b.id === id);
      if (match && match.status !== 'COMPLETED') addedRev = match.amount;
    }

    setStats({
      ...stats,
      revenue: stats.revenue + addedRev,
      recentBookings: updatedBookings
    });
  };

  // Add Product simulation
  const addProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;
    const item = {
      id: `p_${Date.now()}`,
      name: newProdName,
      price: parseFloat(newProdPrice),
      stock: parseInt(newProdStock || '0', 10),
      category: 'General'
    };
    setProducts([...products, item]);
    setNewProdName('');
    setNewProdPrice('');
    setNewProdStock('');
  };

  // Add Bundle simulation
  const addBundle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubName || !newSubPrice || !newSubWashes) return;
    const item = {
      id: `sub_${Date.now()}`,
      name: newSubName,
      price: parseFloat(newSubPrice),
      washesCount: parseInt(newSubWashes, 10),
      validityDays: 30
    };
    setBundles([...bundles, item]);
    setNewSubName('');
    setNewSubPrice('');
    setNewSubWashes('');
  };

  return (
    <div className="admin-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isOnline={isOnline} />

      <main className="main-content">
        {/* Header Section */}
        <header style={styles.header}>
          <div>
            <span style={styles.breadcrumb}>Console / {activeTab}</span>
            <h1 className="gradient-text" style={styles.pageTitle}>
              {activeTab === 'dashboard' && 'Operations Dashboard'}
              {activeTab === 'bookings' && 'Booking Board'}
              {activeTab === 'users' && 'Users & Service Partners'}
              {activeTab === 'subscriptions' && 'Subscription Bundles'}
              {activeTab === 'marketplace' && 'Marketplace Catalog'}
            </h1>
          </div>
          <button 
            onClick={loadData} 
            style={styles.refreshBtn} 
            className="glass"
          >
            <RefreshCw size={18} style={loading ? styles.spinning : {}} />
            <span>Sync</span>
          </button>
        </header>

        {/* Tab content rendering */}
        {activeTab === 'dashboard' && (
          <div style={styles.dashboardTab}>
            {/* Stat Cards Grid */}
            <div style={styles.statsGrid}>
              <StatCard 
                title="Gross Revenue" 
                value={`₹${stats.revenue.toLocaleString('en-IN')}`} 
                icon={DollarSign} 
                change="+12.4%" 
                trend="up" 
                glowColor="6, 182, 212" 
              />
              <StatCard 
                title="Total Washes" 
                value={stats.bookings} 
                icon={CalendarRange} 
                change="+8.2%" 
                trend="up" 
                glowColor="139, 92, 246" 
              />
              <StatCard 
                title="Active Partners" 
                value={stats.partners} 
                icon={Truck} 
                change="+3.1%" 
                trend="up" 
                glowColor="244, 63, 94" 
              />
              <StatCard 
                title="Customer Rating" 
                value={`${stats.avgRating} / 5`} 
                icon={Star} 
                change="+0.5%" 
                trend="up" 
                glowColor="245, 158, 11" 
              />
            </div>

            {/* Graphs & Charts */}
            <div style={styles.chartSection}>
              <LineChart data={stats.weeklyRevenue} />
              
              {/* Partner Quick-view widget */}
              <div style={styles.quickPartners} className="glass">
                <h3 style={styles.widgetTitle}>Active Detailers</h3>
                <div style={styles.detailersList}>
                  {[
                    { name: 'Vikram Singh', status: 'ON_JOB', rating: 4.9, activeBooking: 'B001' },
                    { name: 'Amit Verma', status: 'AVAILABLE', rating: 4.8, activeBooking: '-' },
                    { name: 'Rohan Joshi', status: 'OFFLINE', rating: 4.7, activeBooking: '-' },
                  ].map((p, i) => (
                    <div key={i} style={styles.partnerRow}>
                      <div>
                        <p style={styles.partnerName}>{p.name}</p>
                        <p style={styles.partnerDetails}>Rating: {p.rating} ⭐</p>
                      </div>
                      <span className={`badge badge-${p.status === 'ON_JOB' ? 'progress' : p.status === 'AVAILABLE' ? 'completed' : 'cancelled'}`}>
                        {p.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Bookings Table */}
            <div style={styles.tableSection} className="glass">
              <div style={styles.tableHeader}>
                <h3 style={styles.widgetTitle}>Recent Wash Requests</h3>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table>
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Vehicle</th>
                      <th>Partner</th>
                      <th>Amount</th>
                      <th>Requested At</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentBookings.map((b) => (
                      <tr key={b.id}>
                        <td style={{ fontWeight: 'bold' }}>{b.id}</td>
                        <td>{b.customerName}</td>
                        <td>{b.vehicle}</td>
                        <td>{b.partnerName || <span style={{ color: 'var(--text-muted)' }}>Unassigned</span>}</td>
                        <td>₹{b.amount}</td>
                        <td>{b.time}</td>
                        <td>
                          <span className={`badge badge-${b.status.toLowerCase()}`}>
                            {b.status}
                          </span>
                        </td>
                        <td>
                          <div style={styles.actionsCell}>
                            {b.status === 'PENDING' && (
                              <button 
                                onClick={() => updateBookingStatus(b.id, 'ACCEPTED')} 
                                title="Accept Job"
                                style={styles.actionBtnAccept}
                              >
                                <Check size={14} />
                              </button>
                            )}
                            {b.status === 'ACCEPTED' && (
                              <button 
                                onClick={() => updateBookingStatus(b.id, 'IN_PROGRESS')} 
                                title="Start Clean"
                                style={styles.actionBtnProgress}
                              >
                                <Play size={14} />
                              </button>
                            )}
                            {b.status === 'IN_PROGRESS' && (
                              <button 
                                onClick={() => updateBookingStatus(b.id, 'COMPLETED')} 
                                title="Complete Wash"
                                style={styles.actionBtnComplete}
                              >
                                <Check size={14} />
                              </button>
                            )}
                            {b.status !== 'COMPLETED' && b.status !== 'CANCELLED' && (
                              <button 
                                onClick={() => updateBookingStatus(b.id, 'CANCELLED')} 
                                title="Cancel Job"
                                style={styles.actionBtnCancel}
                              >
                                <X size={14} />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bookings' && (
          <div style={styles.tableSection} className="glass">
            <h3 style={styles.widgetTitle}>Washes & Maintenance Logs</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
              Detailed monitor showing all platform logs. Select and update statuses.
            </p>
            <table>
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Vehicle Info</th>
                  <th>Assigned Partner</th>
                  <th>Total Cost</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td>{b.id}</td>
                    <td>{b.customerName}</td>
                    <td>{b.vehicle}</td>
                    <td>{b.partnerName || 'None'}</td>
                    <td>₹{b.amount}</td>
                    <td>
                      <span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span>
                    </td>
                    <td>
                      <div style={styles.actionsCell}>
                        <button 
                          onClick={() => updateBookingStatus(b.id, 'COMPLETED')} 
                          disabled={b.status === 'COMPLETED'}
                          className="btn-secondary"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                        >
                          Complete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'users' && (
          <div style={styles.twoColumnGrid}>
            {/* Customers list */}
            <div style={styles.tableSection} className="glass">
              <h3 style={styles.widgetTitle}>Platform Customers</h3>
              <div style={{ marginTop: '1rem' }}>
                {[
                  { name: 'Aditya Sharma', email: 'aditya@gmail.com', phone: '+91 98765 43210', washes: 12 },
                  { name: 'Priya Patel', email: 'priya@outlook.com', phone: '+91 87654 32109', washes: 4 },
                  { name: 'Rajesh Kumar', email: 'rajesh@yahoo.com', phone: '+91 76543 21098', washes: 25 },
                  { name: 'Sneha Reddy', email: 'sneha@rediff.com', phone: '+91 65432 10987', washes: 18 },
                ].map((c, idx) => (
                  <div key={idx} style={styles.userListItem}>
                    <div>
                      <p style={styles.userName}>{c.name}</p>
                      <p style={styles.userDetails}>{c.email} • {c.phone}</p>
                    </div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{c.washes} Washes</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Partners list */}
            <div style={styles.tableSection} className="glass">
              <h3 style={styles.widgetTitle}>Service Detailers</h3>
              <div style={{ marginTop: '1rem' }}>
                {[
                  { name: 'Vikram Singh', phone: '+91 99988 87776', rating: '4.9 (42 washes)', equipment: 'All Checked' },
                  { name: 'Amit Verma', phone: '+91 88877 76665', rating: '4.8 (31 washes)', equipment: 'Vacuum needs service' },
                  { name: 'Rohan Joshi', phone: '+91 77766 65554', rating: '4.7 (15 washes)', equipment: 'All Checked' },
                ].map((p, idx) => (
                  <div key={idx} style={styles.userListItem}>
                    <div>
                      <p style={styles.userName}>{p.name}</p>
                      <p style={styles.userDetails}>{p.phone} • {p.rating}</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--accent-pink)', marginTop: '0.2rem' }}>
                        Equipment: {p.equipment}
                      </p>
                    </div>
                    <button className="btn-secondary" style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}>
                      Approve
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'subscriptions' && (
          <div style={styles.twoColumnGridWide}>
            {/* Create subscription bundle */}
            <div style={styles.tableSection} className="glass">
              <h3 style={styles.widgetTitle}>Create Bundle</h3>
              <form onSubmit={addBundle} style={styles.form}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Bundle Title</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Bronze Wash Plan"
                    value={newSubName} 
                    onChange={e => setNewSubName(e.target.value)} 
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Price (INR)</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 1500"
                    value={newSubPrice} 
                    onChange={e => setNewSubPrice(e.target.value)} 
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Washes Count</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 5"
                    value={newSubWashes} 
                    onChange={e => setNewSubWashes(e.target.value)} 
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
                  <Plus size={16} style={{ marginRight: '0.5rem', display: 'inline' }} /> Create Bundle
                </button>
              </form>
            </div>

            {/* List Active Bundles */}
            <div style={styles.tableSection} className="glass">
              <h3 style={styles.widgetTitle}>Active Packages</h3>
              <div style={styles.bundlesGrid}>
                {bundles.map((b) => (
                  <div key={b.id} style={styles.bundleCard} className="glass">
                    <h4 style={styles.bundleTitle}>{b.name}</h4>
                    <p style={styles.bundlePrice}>₹{b.price}</p>
                    <p style={styles.bundleDetail}>{b.washesCount} Washes • Validity {b.validityDays} Days</p>
                    <button style={styles.deleteBtn} onClick={() => setBundles(bundles.filter(item => item.id !== b.id))}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'marketplace' && (
          <div style={styles.twoColumnGridWide}>
            {/* Create Product */}
            <div style={styles.tableSection} className="glass">
              <h3 style={styles.widgetTitle}>Add New Product</h3>
              <form onSubmit={addProduct} style={styles.form}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Product Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Tire Polish" 
                    value={newProdName}
                    onChange={e => setNewProdName(e.target.value)}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Price (INR)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    placeholder="e.g. 350.00" 
                    value={newProdPrice}
                    onChange={e => setNewProdPrice(e.target.value)}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Stock Quantity</label>
                  <input 
                    type="number" 
                    placeholder="e.g. 50" 
                    value={newProdStock}
                    onChange={e => setNewProdStock(e.target.value)}
                  />
                </div>
                <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
                  <Plus size={16} style={{ marginRight: '0.5rem', display: 'inline' }} /> Add to Catalog
                </button>
              </form>
            </div>

            {/* List Products */}
            <div style={styles.tableSection} className="glass">
              <h3 style={styles.widgetTitle}>Product Catalog</h3>
              <div style={{ marginTop: '1rem' }}>
                {products.map((p) => (
                  <div key={p.id} style={styles.userListItem}>
                    <div>
                      <p style={styles.userName}>{p.name}</p>
                      <p style={styles.userDetails}>₹{p.price} • Category: {p.category}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontSize: '0.85rem', color: p.stock < 10 ? 'var(--error)' : 'var(--text-secondary)' }}>
                        Stock: {p.stock}
                      </span>
                      <button style={styles.deleteBtnInline} onClick={() => setProducts(products.filter(item => item.id !== p.id))}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2.5rem',
  },
  breadcrumb: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  pageTitle: {
    fontSize: '2.2rem',
    marginTop: '0.2rem',
  },
  refreshBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.25rem',
    color: 'var(--text-primary)',
    border: '1px solid var(--glass-border)',
    borderRadius: 'var(--radius-sm)',
  },
  spinning: {
    animation: 'pulse-glow 1.5s infinite',
  },
  dashboardTab: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1.5rem',
  },
  chartSection: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem',
  },
  quickPartners: {
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  widgetTitle: {
    fontSize: '1.2rem',
    color: 'var(--text-primary)',
    marginBottom: '1rem',
    fontFamily: 'var(--font-display)',
    fontWeight: 600,
  },
  detailersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  partnerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem',
    background: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid rgba(255, 255, 255, 0.02)',
  },
  partnerName: {
    fontWeight: 600,
    fontSize: '0.95rem',
  },
  partnerDetails: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  tableSection: {
    padding: '1.5rem',
  },
  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.2rem',
  },
  actionsCell: {
    display: 'flex',
    gap: '0.5rem',
  },
  actionBtnAccept: {
    padding: '0.4rem',
    background: 'rgba(6, 182, 212, 0.1)',
    color: 'var(--accent-secondary)',
    borderRadius: '4px',
  },
  actionBtnProgress: {
    padding: '0.4rem',
    background: 'rgba(139, 92, 246, 0.1)',
    color: 'var(--accent-primary)',
    borderRadius: '4px',
  },
  actionBtnComplete: {
    padding: '0.4rem',
    background: 'rgba(16, 185, 129, 0.1)',
    color: 'var(--success)',
    borderRadius: '4px',
  },
  actionBtnCancel: {
    padding: '0.4rem',
    background: 'rgba(239, 68, 68, 0.1)',
    color: 'var(--error)',
    borderRadius: '4px',
  },
  twoColumnGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1.5rem',
  },
  twoColumnGridWide: {
    display: 'grid',
    gridTemplateColumns: '1fr 1.5fr',
    gap: '1.5rem',
  },
  userListItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    background: 'rgba(255, 255, 255, 0.02)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.04)',
    borderRadius: 'var(--radius-sm)',
    marginBottom: '0.75rem',
  },
  userName: {
    fontWeight: 600,
    fontSize: '1rem',
  },
  userDetails: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    marginTop: '1rem',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  label: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    fontWeight: 500,
  },
  bundlesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem',
    marginTop: '1rem',
  },
  bundleCard: {
    padding: '1.25rem',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  bundleTitle: {
    fontSize: '1.1rem',
    fontWeight: 600,
  },
  bundlePrice: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--accent-secondary)',
  },
  bundleDetail: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
  },
  deleteBtn: {
    position: 'absolute',
    right: '10px',
    top: '10px',
    background: 'transparent',
    color: 'var(--error)',
    padding: '0.2rem',
  },
  deleteBtnInline: {
    background: 'transparent',
    color: 'var(--error)',
  }
};
