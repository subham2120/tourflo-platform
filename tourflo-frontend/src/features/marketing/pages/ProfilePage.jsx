import React, { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { User, Mail, Phone, LogOut, Ticket, Bus, Calendar } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import apiClient from '../../../api/apiClient';
import Footer from '../../../components/layout/Footer';

export default function ProfilePage() {
  const { user, authLoading, logoutCustomer } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  useEffect(() => {
    if (!user?.phone) return;
    const loadTickets = async () => {
      setLoadingTickets(true);
      try {
        const res = await apiClient.get('/tours/my-tickets', {
          params: { phone: user.phone },
        });
        setBookings(Array.isArray(res.data) ? res.data : []);
      } catch {
        setBookings([]);
      } finally {
        setLoadingTickets(false);
      }
    };
    loadTickets();
  }, [user?.phone]);

  if (authLoading) {
    return <div className="p-16 text-center text-sm text-slate-500">Loading profile...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: '/profile' }} />;
  }

  return (
    <div className="min-h-screen bg-[#F8F8F6] flex flex-col justify-between">
      <div className="max-w-5xl w-full mx-auto px-6 py-12 space-y-8">
        {/* Profile Header Card */}
        <div className="bg-[#0B1F3A] text-white rounded-3xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-block bg-amber-400 text-slate-950 text-xs font-extrabold px-3 py-0.5 rounded-full">
              {user.role} ACCOUNT
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
              <User size={24} className="text-amber-400" />
              <span>{user.name}</span>
            </h1>
            <div className="flex flex-wrap gap-4 text-xs text-slate-300 pt-1">
              <span className="flex items-center gap-1.5">
                <Mail size={14} className="text-amber-400" /> {user.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone size={14} className="text-amber-400" /> {user.phone || 'Not provided'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/routes"
              className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-5 py-2.5 rounded-xl text-xs transition"
            >
              Book AC Bus
            </Link>
            <button
              onClick={logoutCustomer}
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center gap-1.5 transition"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Customer Bookings Section */}
        <div className="bg-white rounded-3xl border border-slate-200 p-7">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
            <h2 className="text-lg font-extrabold text-[#0B1F3A] flex items-center gap-2">
              <Ticket size={18} className="text-amber-500" />
              <span>My Recent Bookings ({user.phone})</span>
            </h2>
          </div>

          {loadingTickets ? (
            <p className="text-sm text-slate-500 py-6 text-center">Loading your bookings...</p>
          ) : bookings.length === 0 ? (
            <div className="text-center py-8 space-y-3">
              <p className="text-sm text-slate-500">No AC bus bookings found for {user.phone}.</p>
              <Link
                to="/routes"
                className="inline-block bg-[#0B1F3A] text-white text-xs font-bold px-5 py-2.5 rounded-xl"
              >
                Explore Available Routes
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {bookings.map((b) => (
                <div key={b.id} className="p-5 rounded-2xl bg-[#F8F8F6] border border-slate-200">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="text-[#0B1F3A]">Booking #{b.id} • Seat {b.seatNumber}</span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] ${
                        b.status === 'CONFIRMED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'CANCELLED'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-[#0B1F3A] mt-2 flex items-center gap-1.5">
                    <Bus size={14} className="text-amber-600" />
                    <span>{b.tourRoute?.tourTitle || 'Tourflo AC Coach'}</span>
                  </p>
                  <p className="text-xs text-slate-600 mt-1 flex items-center gap-1.5">
                    <Calendar size={13} />
                    <span>{b.travelDate} • Pickup: {b.selectedBoardingPoint}</span>
                  </p>
                  <p className="text-xs font-bold text-slate-700 mt-2">
                    Amount: ₹{b.bookingAmount} • Paid: {b.amountPaid != null ? `₹${b.amountPaid}` : 'Pending'} ({b.paymentStatus})
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}