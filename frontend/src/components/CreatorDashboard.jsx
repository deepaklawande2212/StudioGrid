import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Calendar, Clock, MapPin, IndianRupee, XCircle } from 'lucide-react';

export default function CreatorDashboard({ user }) {
  const [studios, setStudios] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedStudio, setSelectedStudio] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    bookingDate: new Date().toISOString().split('T')[0],
    startHour: 10,
    endHour: 12,
  });

  const loadData = async () => {
    const [sData, bData] = await Promise.all([
      api.getStudios(),
      api.getCreatorBookings(user.id),
    ]);
    setStudios(sData);
    setBookings(bData);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleBook = async (e) => {
    e.preventDefault();
    try {
      await api.createBooking({
        studioId: selectedStudio.id,
        creatorId: user.id,
        bookingDate: bookingForm.bookingDate,
        startHour: Number(bookingForm.startHour),
        endHour: Number(bookingForm.endHour),
      });
      setSelectedStudio(null);
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const cancelBooking = async (id) => {
    await api.updateBookingStatus(id, 'CANCELLED');
    loadData();
  };

  const studioMap = Object.fromEntries(studios.map((s) => [s.id, s]));

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Explore Studios & Sets</h1>
        <p style={{ color: 'var(--muted)' }}>
          Pick a space, request your shoot hours, and settle offline directly with the studio.
        </p>
      </div>

      {/* Studio Catalog */}
      <div className="grid-3" style={{ marginBottom: '3rem' }}>
        {studios.map((studio) => (
          <div className="card" key={studio.id}>
            <img src={studio.imageUrl} alt={studio.name} className="studio-img" />
            <div className="card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem' }}>
                <span className="badge badge-type">{studio.setType.replace('_', ' ')}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--muted)', fontSize: '0.85rem' }}>
                  <MapPin size={14} /> {studio.city}
                </span>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem' }}>{studio.name}</h3>
              <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: '1.1rem', minHeight: '42px' }}>
                {studio.description}
              </p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.85rem', borderTop: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>
                  ₹{studio.hourlyRate} <span style={{ fontSize: '0.8rem', color: 'var(--muted)', fontWeight: 500 }}>/ hr</span>
                </div>
                <button className="btn btn-primary" onClick={() => setSelectedStudio(studio)}>
                  Request Slot
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* My Booking Requests */}
      <h2 style={{ fontSize: '1.35rem', fontWeight: 700, marginBottom: '1rem' }}>My Booking Requests</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Studio</th>
              <th>Date</th>
              <th>Time Slot</th>
              <th>Est. Offline Total</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  No booking requests yet. Select a studio above to get started!
                </td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 600 }}>{studioMap[b.studioId]?.name || `Studio #${b.studioId}`}</td>
                  <td>{b.bookingDate}</td>
                  <td>{b.startHour}:00 – {b.endHour}:00</td>
                  <td style={{ fontWeight: 700 }}>₹{b.totalAmount}</td>
                  <td><span className={`badge badge-${b.status}`}>{b.status}</span></td>
                  <td>
                    {b.status === 'PENDING' && (
                      <button className="btn btn-danger" style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }} onClick={() => cancelBooking(b.id)}>
                        <XCircle size={14} /> Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Booking Modal */}
      {selectedStudio && (
        <div className="modal-backdrop" onClick={() => setSelectedStudio(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.25rem' }}>Book {selectedStudio.name}</h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: '1.25rem' }}>
              ₹{selectedStudio.hourlyRate}/hr • {selectedStudio.city}
            </p>

            <form onSubmit={handleBook} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                  <Calendar size={13} style={{ marginRight: 4 }} /> Shoot Date
                </label>
                <input
                  type="date"
                  className="input"
                  required
                  value={bookingForm.bookingDate}
                  onChange={(e) => setBookingForm({ ...bookingForm, bookingDate: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                    <Clock size={13} style={{ marginRight: 4 }} /> Start Hour (24h)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="23"
                    className="input"
                    required
                    value={bookingForm.startHour}
                    onChange={(e) => setBookingForm({ ...bookingForm, startHour: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                    End Hour (24h)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    className="input"
                    required
                    value={bookingForm.endHour}
                    onChange={(e) => setBookingForm({ ...bookingForm, endHour: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ background: '#0d0d10', padding: '0.85rem', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Offline Payable Estimate</span>
                <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#c084fc' }}>
                  <IndianRupee size={15} style={{ verticalAlign: 'middle' }} />
                  {Math.max(0, (bookingForm.endHour - bookingForm.startHour) * selectedStudio.hourlyRate)}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setSelectedStudio(null)}>
                  Close
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}