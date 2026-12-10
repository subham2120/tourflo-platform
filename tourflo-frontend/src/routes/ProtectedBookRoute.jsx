
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BookNowPage from '../features/bookings/pages/BookNowPage';

export default function ProtectedBookRoute({ onBookingUpdated }) {
  const { user, authLoading } = useAuth();

  if (authLoading) return null;

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: '/book' }}
      />
    );
  }

  return <BookNowPage onBookingUpdated={onBookingUpdated} />;
}
