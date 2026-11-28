import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Plus, Trash2, Check, X } from 'lucide-react';

export default function OwnerDashboard({ user }) {
  const [studios, setStudios] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    setType: 'PODCAST',
    city: 'Pune',
    hourlyRate: 1500,
    description: '',
    imageUrl: '',
  });

  const loadData = async () => {
    const [sData, bData] = await Promise.all([
      api.getOwnerStudios(user.id),
      api.getOwnerBookings(user.id),
    ]);
    setStudios(sData);
    setBookings(bData);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAddStudio = async (e) => {
    e.preventDefault();
    try {
      await api.createStudio({ ...form, ownerId: user.id, hourlyRate: Number(form.hourlyRate) });
      setForm({ name: '', setType: 'PODCAST', city: 'Pune', hourlyRate: 1500, description: '', imageUrl: '' });
      setShowAdd(false);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteStudio = async (id) => {
    try {
      await api.deleteStudio(id);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDecision = async (booking, status) => {
    const bookingId = typeof booking === 'object' ? booking.id : booking;
    const wasPaid = typeof booking === 'object' && booking.paymentStatus === 'PAID';
    try {
      await api.updateBookingStatus(bookingId, status);
      await loadData();
      if (status === 'REJECTED' && wasPaid) {
        alert('Booking rejected. Simulated payment status has been updated to REFUNDED.');
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const studioMap = Object.fromEntries(studios.map((s) => [s.id, s]));

  return (
    <div className="container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Studio Owner Hub</h1>
          <p style={{ color: 'var(--muted)' }}>
            Manage your sets (09:00–22:00 slot window), review simulated payments, and approve or reject incoming creator requests.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
          <Plus size={18} /> Add Studio / Set
        </button>
      </div>

      {/* Add Studio Form */}
      {showAdd && (
        <form onSubmit={handleAddStudio} className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h3 style={{ fontWeight: 700 }}>New Studio / Set Listing</h3>
            <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>Standard booking window: 09:00 – 22:00</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <input className="input" placeholder="Studio / Set Name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <select value={form.setType} onChange={(e) => setForm({ ...form, setType: e.target.value })}>
              <option value="PODCAST">Podcast Room</option>
              <option value="SHOOT">Photo / Video Shoot</option>
              <option value="BRAND_VIDEO">Brand Video Set</option>
              <option value="SET">Custom Production Set</option>
            </select>
            <input className="input" placeholder="City / Area (e.g. Pune, Baner)" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input className="input" type="number" placeholder="Hourly Rate (₹)" required value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })} />
          </div>
          <div style={{ display: 'grid', gap: '1rem', marginBottom: '1rem' }}>
            <input className="input" placeholder="Cover Image URL (optional)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            <textarea rows="2" placeholder="Equipment, lighting & acoustic specs..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <button type="submit" className="btn btn-primary">Publish Studio</button>
            <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>Cancel</button>
          </div>
        </form>
      )}

      {/* Owner Booking Queue */}
      <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1rem' }}>Incoming Booking Queue</h2>
      <div className="table-wrap" style={{ marginBottom: '2.5rem' }}>
        <table>
          <thead>
            <tr>
              <th>Booking ID</th>
              <th>Studio / Set</th>
              <th>Date</th>
              <th>Hours</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Decision</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', color: 'var(--muted)' }}>No booking requests yet.</td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id}>
                  <td>#{b.id}</td>
                  <td style={{ fontWeight: 600 }}>{studioMap[b.studioId]?.name || `Studio #${b.studioId}`}</td>
                  <td>{b.bookingDate}</td>
                  <td>{b.startHour}:00 – {b.endHour}:00</td>
                  <td style={{ fontWeight: 700 }}>₹{b.totalAmount}</td>
                  <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <span className="badge badge-type" style={{ width: 'fit-content' }}>
                        {b.paymentStatus || 'UNPAID'}
                      </span>
                      {b.paymentMethod && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                          {b.paymentMethod}
                        </span>
                      )}
                      {b.paymentRef && (
                        <span style={{ fontSize: '0.72rem', color: '#c084fc', fontFamily: 'monospace' }}>
                          {b.paymentRef}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    {b.status === 'PENDING' ? (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn btn-success" style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }} onClick={() => handleDecision(b, 'APPROVED')}>
                          <Check size={14} /> Approve
                        </button>
                        <button className="btn btn-danger" style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }} onClick={() => handleDecision(b, 'REJECTED')}>
                          <X size={14} /> Reject
                        </button>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--muted)', fontSize: '0.82rem' }}>Processed</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* My Listed Studios */}
      <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1rem' }}>My Listed Studios ({studios.length})</h2>
      <div className="grid-3">
        {studios.map((s) => (
          <div className="card" key={s.id}>
            <img src={s.imageUrl} alt={s.name} className="studio-img" />
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="badge badge-type">{s.setType}</span>
                <span style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{s.city}</span>
              </div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{s.name}</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.85rem', margin: '0.4rem 0 1rem' }}>{s.description}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>₹{s.hourlyRate}/hr</strong>
                <button className="btn btn-danger" style={{ padding: '0.4rem 0.75rem' }} onClick={() => handleDeleteStudio(s.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}