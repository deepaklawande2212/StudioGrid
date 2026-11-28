import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { RefreshCw } from 'lucide-react';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [studios, setStudios] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');

  const loadAdminData = async () => {
    setError('');
    try {
      const [u, s, b] = await Promise.all([
        api.getUsers(),
        api.getStudios(),
        api.getAllBookings(),
      ]);
      setUsers(u || []);
      setStudios(s || []);
      setBookings(b || []);
    } catch (err) {
      setError(err.message || 'Failed to load admin overview');
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Platform Admin Oversight</h1>
          <p style={{ color: 'var(--muted)' }}>
            Global directory of registered accounts, Pune sets (09:00–22:00), simulated payments, and booking records.
          </p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={loadAdminData}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && (
        <div style={{ background: 'rgba(239,68,68,0.15)', color: '#f87171', padding: '0.75rem', borderRadius: '10px', marginBottom: '1.25rem', fontSize: '0.88rem' }}>
          {error}
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
        <div className="card" style={{ padding: '1.5rem' }}>
          <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Total Users</span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem' }}>{users.length}</h2>
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Listed Studios</span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem', color: '#c084fc' }}>{studios.length}</h2>
        </div>
        <div className="card" style={{ padding: '1.5rem' }}>
          <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>Total Bookings</span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem', color: '#34d399' }}>{bookings.length}</h2>
        </div>
      </div>

      {/* Users Table */}
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.85rem' }}>Registered Users</h2>
      <div className="table-wrap" style={{ marginBottom: '2.5rem' }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>#{u.id}</td>
                <td style={{ fontWeight: 600 }}>{u.name}</td>
                <td>{u.email}</td>
                <td><span className="badge badge-type">{u.role}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Listed Studios Table */}
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.85rem' }}>Listed Studios</h2>
      <div className="table-wrap" style={{ marginBottom: '2.5rem' }}>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Type</th>
              <th>City</th>
              <th>Hourly Rate</th>
            </tr>
          </thead>
          <tbody>
            {studios.map((s) => (
              <tr key={s.id}>
                <td>#{s.id}</td>
                <td style={{ fontWeight: 600 }}>{s.name}</td>
                <td><span className="badge badge-type">{s.setType}</span></td>
                <td>{s.city}</td>
                <td style={{ fontWeight: 700 }}>₹{s.hourlyRate}/hr</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Bookings Table */}
      <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.85rem' }}>All Platform Bookings</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Studio ID</th>
              <th>Creator ID</th>
              <th>Date & Slot</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Payment</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id}>
                <td>#{b.id}</td>
                <td>Studio #{b.studioId}</td>
                <td>Creator #{b.creatorId}</td>
                <td>{b.bookingDate} ({b.startHour}:00–{b.endHour}:00)</td>
                <td style={{ fontWeight: 700 }}>₹{b.totalAmount}</td>
                <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                <td>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span className="badge badge-type" style={{ width: 'fit-content' }}>
                      {b.paymentStatus || 'UNPAID'}
                    </span>
                    {(b.paymentMethod || b.paymentRef) && (
                      <span style={{ fontSize: '0.72rem', color: 'var(--muted)', fontFamily: b.paymentRef ? 'monospace' : 'inherit' }}>
                        {[b.paymentMethod, b.paymentRef].filter(Boolean).join(' • ')}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}