import React, { useEffect, useState } from 'react';
import { getBookingsByUserId, cancelBooking } from '../api/bookings';
import TokenService from '../api/token';
import { jwtDecode } from "jwt-decode"; 
import { useNavigate } from 'react-router-dom';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const userId = TokenService.getClaims()?.userId;
  const navigate = useNavigate(); 

  useEffect(() => {
    const checkUserAccess = () => {
      const token = TokenService.getAccessToken();
      if (!token) {
        navigate('/login');
        return;
      }
      const decodedToken = jwtDecode(token);
      if (decodedToken.exp < Date.now() / 1000) {
        TokenService.clear();
        navigate('/login');
        return;
      }
      if (!decodedToken.roles?.includes("STUDENT")) {
        navigate('/accessDenied');
        return;
      }
    };

    checkUserAccess();

    const fetchBookings = async () => {
      try {
        const data = await getBookingsByUserId(userId);
        console.log(data);
        
        setBookings(data);
      } catch (error) {
        console.error('Failed to fetch bookings', error);
      } finally {
        setLoading(false);
      }
    };

    if (userId) fetchBookings();
  }, [userId, navigate]);

  const handleCancel = async (bookingId) => {
    try {
      await cancelBooking(bookingId);
      alert("Booking cancelled!");
      setBookings(prev =>
        prev.map(b =>
          b.id === bookingId ? { ...b, bookingStatus: 'CANCELLED' }
 : b
        )
      );
    } catch (error) {
      alert("Failed to cancel booking.");
      console.error(error);
    }
  };

  if (loading) return <div>Loading your bookings...</div>;
  if (bookings.length === 0) return <div>You have no bookings yet.</div>;

  return (
    <div style={{ padding: '2rem' }}>
      <h2 style={{ marginBottom: '1rem' }}>My Bookings</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse', boxShadow: '0 0 10px rgba(0,0,0,0.1)' }}>
        <thead>
          <tr style={{ background: '#f4f4f4', textAlign: 'left' }}>
            <th style={thStyle}>Class Name</th>
            <th style={thStyle}>Category</th>
            <th style={thStyle}>Start</th>
            <th style={thStyle}>End</th>
            <th style={thStyle}>Status</th>
            <th style={thStyle}>Action</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map(booking => (
            <tr key={booking.id} style={{ borderBottom: '1px solid #ddd' }}>
              <td style={tdStyle}>{booking.danceClassName}</td>
              <td style={tdStyle}>{booking.categoryName}</td>
              <td style={tdStyle}>{new Date(booking.classStartTime).toLocaleString()}</td>
              <td style={tdStyle}>{new Date(booking.classEndTime).toLocaleString()}</td>
              <td style={tdStyle}>{booking.bookingStatus}</td>

              <td style={tdStyle}>
                {booking.bookingStatus === 'CANCELLED' ? (
                  <span style={{ color: 'gray' }}>Cancelled</span>
                ) : (
                  <button
                    onClick={() => handleCancel(booking.id)}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#e53935',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    Cancel
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const thStyle = {
  padding: '12px',
  borderBottom: '2px solid #ddd'
};

const tdStyle = {
  padding: '12px'
};

export default MyBookings;
