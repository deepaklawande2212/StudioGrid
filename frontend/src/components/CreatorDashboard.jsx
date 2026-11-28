import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { Calendar, Clock, MapPin, IndianRupee, XCircle, Search, RotateCcw, CreditCard, CheckCircle2 } from 'lucide-react';

export default function CreatorDashboard({ user }) {
  const [studios, setStudios] = useState([]);
  const [allStudios, setAllStudios] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [selectedStudio, setSelectedStudio] = useState(null);
  const [bookingError, setBookingError] = useState('');
  const [payingBooking, setPayingBooking] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentError, setPaymentError] = useState('');
  const [isPaying, setIsPaying] = useState(false);
  const [filters, setFilters] = useState({
    city: 'Pune',
    setType: 'ALL',
    maxRate: '',
  });
  const [bookingForm, setBookingForm] = useState({
    bookingDate: new Date().toISOString().split('T')[0],
    startHour: 10,
    endHour: 12,
  });

  const loadStudios = async (activeFilters = filters) => {
    const [filteredData, fullData] = await Promise.all([
      api.getStudios(activeFilters),
      api.getStudios(),
    ]);
    setStudios(filteredData);
    setAllStudios(fullData);
  };

  const loadBookings = async () => {
    const bData = await api.getCreatorBookings(user.id);
    setBookings(bData);
  };

  useEffect(() => {
    loadStudios(filters);
    loadBookings();
  }, []);

  const handleFilterSubmit = async (e) => {
    e.preventDefault();
    await loadStudios(filters);
  };

  const handleResetFilters = async () => {
    const cleared = { city: '', setType: 'ALL', maxRate: '' };
    setFilters(cleared);
    await loadStudios(cleared);
  };

  const openBookingModal = (studio) => {
    setBookingError('');
    setSelectedStudio(studio);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingError('');
    try {
      await api.createBooking({
        studioId: selectedStudio.id,
        creatorId: user.id,
        bookingDate: bookingForm.bookingDate,
        startHour: Number(bookingForm.startHour),
        endHour: Number(bookingForm.endHour),
      });
      setSelectedStudio(null);
      loadBookings();
    } catch (err) {
      setBookingError(err.message);
      alert(err.message);
    }
  };

  const openPaymentModal = (booking) => {
    setPaymentError('');
    setPaymentMethod(booking.paymentMethod || 'UPI');
    setPayingBooking(booking);
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (!payingBooking) return;
    setPaymentError('');
    setIsPaying(true);
    try {
      const updated = await api.payBooking(payingBooking.id, paymentMethod);
      setPayingBooking(null);
      await loadBookings();
      alert(`Payment complete! Booking is now DONE. Ref: ${updated.paymentRef}`);
    } catch (err) {
      setPaymentError(err.message);
    } finally {
      setIsPaying(false);
    }
  };

  const cancelBooking = async (booking) => {
    const bookingId = typeof booking === 'object' ? booking.id : booking;
    const wasPaid = typeof booking === 'object' && booking.paymentStatus === 'PAID';
    try {
      await api.updateBookingStatus(bookingId, 'CANCELLED');
      await loadBookings();
      if (wasPaid) {
        alert('Booking cancelled. Simulated payment status has been marked as REFUNDED.');
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const studioMap = Object.fromEntries(allStudios.map((s) => [s.id, s]));

  return (
    <div className="container">
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.85rem', fontWeight: 800 }}>Explore Pune Studios & Sets</h1>
        <p style={{ color: 'var(--muted)' }}>
          Open 09:00–22:00 • Flow: Request Slot → Owner Approves → Pay Now → Done.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <form
        onSubmit={handleFilterSubmit}
        className="card"
        style={{
          padding: '1rem',
          marginBottom: '2rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
          gap: '0.75rem',
          alignItems: 'center',
        }}
      >
        <input
          type="text"
          className="input"
          placeholder="City or area (e.g. Pune, Baner)"
          value={filters.city}
          onChange={(e) => setFilters({ ...filters, city: e.target.value })}
        />

        <select
          className="input"
          value={filters.setType}
          onChange={(e) => setFilters({ ...filters, setType: e.target.value })}
        >
          <option value="ALL">All Set Types</option>
          <option value="PODCAST">PODCAST</option>
          <option value="SHOOT">SHOOT</option>
          <option value="BRAND_VIDEO">BRAND VIDEO</option>
          <option value="SET">SET</option>
        </select>

        <input
          type="number"
          min="0"
          step="100"
          className="input"
          placeholder="Max ₹ / hr (e.g. 2500)"
          value={filters.maxRate}
          onChange={(e) => setFilters({ ...filters, maxRate: e.target.value })}
        />

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
            <Search size={15} /> Filter
          </button>
          <button type="button" className="btn btn-ghost" onClick={handleResetFilters} title="Reset filters">
            <RotateCcw size={15} />
          </button>
        </div>
      </form>

      {/* Studio Catalog */}
      <div className="grid-3" style={{ marginBottom: '3rem' }}>
        {studios.length === 0 ? (
          <div className="card" style={{ padding: '1.5rem', color: 'var(--muted)' }}>
            No studios match your current filters. Try clearing or adjusting them.
          </div>
        ) : (
          studios.map((studio) => (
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
                  <button className="btn btn-primary" onClick={() => openBookingModal(studio)}>
                    Request Slot
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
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
              <th>Total</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {bookings.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  No booking requests yet. Select a studio above to get started!
                </td>
              </tr>
            ) : (
              bookings.map((b) => {
                const payStatus = b.paymentStatus || 'UNPAID';
                const canPay = b.status === 'APPROVED' && payStatus !== 'PAID';
                const isDone = b.status === 'COMPLETED' && payStatus === 'PAID';

                return (
                  <tr key={b.id}>
                    <td style={{ fontWeight: 600 }}>{studioMap[b.studioId]?.name || `Studio #${b.studioId}`}</td>
                    <td>{b.bookingDate}</td>
                    <td>{b.startHour}:00 – {b.endHour}:00</td>
                    <td style={{ fontWeight: 700 }}>₹{b.totalAmount}</td>
                    <td>
                      <span className={`badge badge-${b.status}`}>
                        {isDone ? 'COMPLETED (DONE)' : b.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <span className="badge badge-type" style={{ width: 'fit-content' }}>
                          {payStatus}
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
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                        {canPay && (
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                            onClick={() => openPaymentModal(b)}
                          >
                            <CreditCard size={14} /> Pay Now
                          </button>
                        )}
                        {b.status === 'PENDING' && (
                          <>
                            <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>Awaiting Approval</span>
                            <button
                              type="button"
                              className="btn btn-danger"
                              style={{ padding: '0.35rem 0.7rem', fontSize: '0.8rem' }}
                              onClick={() => cancelBooking(b)}
                            >
                              <XCircle size={14} /> Cancel
                            </button>
                          </>
                        )}
                        {isDone && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: '0.8rem', color: '#34d399', fontWeight: 600 }}>
                            <CheckCircle2 size={14} /> Done
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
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
              ₹{selectedStudio.hourlyRate}/hr • {selectedStudio.city} • Hours: 09:00–22:00
            </p>

            {bookingError && (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.14)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                  color: '#fca5a5',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  marginBottom: '0.9rem',
                }}
              >
                {bookingError}
              </div>
            )}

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
                    <Clock size={13} style={{ marginRight: 4 }} /> Start Hour (9–21)
                  </label>
                  <input
                    type="number"
                    min="9"
                    max="21"
                    className="input"
                    required
                    value={bookingForm.startHour}
                    onChange={(e) => setBookingForm({ ...bookingForm, startHour: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                    End Hour (10–22)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="22"
                    className="input"
                    required
                    value={bookingForm.endHour}
                    onChange={(e) => setBookingForm({ ...bookingForm, endHour: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ background: '#0d0d10', padding: '0.85rem', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Estimated Total</span>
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

      {/* Simulated Payment Modal */}
      {payingBooking && (
        <div className="modal-backdrop" onClick={() => !isPaying && setPayingBooking(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '0.25rem' }}>
              Simulated Checkout • Booking #{payingBooking.id}
            </h3>
            <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: '1.1rem' }}>
              {studioMap[payingBooking.studioId]?.name || `Studio #${payingBooking.studioId}`} • {payingBooking.bookingDate} ({payingBooking.startHour}:00–{payingBooking.endHour}:00)
            </p>

            {paymentError && (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.14)',
                  border: '1px solid rgba(239, 68, 68, 0.45)',
                  color: '#fca5a5',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  marginBottom: '0.9rem',
                }}
              >
                {paymentError}
              </div>
            )}

            <form onSubmit={handleConfirmPayment} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label style={{ fontSize: '0.82rem', color: 'var(--muted)', display: 'block', marginBottom: 4 }}>
                  Simulated Payment Method
                </label>
                <select
                  className="input"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                >
                  <option value="UPI">UPI (Simulated Instant Pay)</option>
                  <option value="CARD">Debit / Credit Card (Simulated)</option>
                  <option value="NETBANKING">Net Banking (Simulated)</option>
                  <option value="OFFLINE">Mark Offline / Studio Desk Settled</option>
                </select>
              </div>

              <div style={{ background: '#0d0d10', padding: '0.85rem', borderRadius: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--muted)', fontSize: '0.88rem' }}>Amount to Simulate</span>
                <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#34d399' }}>
                  <IndianRupee size={15} style={{ verticalAlign: 'middle' }} />
                  {payingBooking.totalAmount}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ flex: 1 }}
                  disabled={isPaying}
                  onClick={() => setPayingBooking(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={isPaying}
                >
                  {isPaying ? 'Processing...' : 'Confirm Simulated Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}