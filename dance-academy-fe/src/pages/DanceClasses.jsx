import React, { useEffect, useState, useContext } from 'react';
import { fetchDanceClasses, bookDanceClass, fetchAvailableSpots, notifyMeForClass } from '../api/classes';
import { AuthContext } from '../context/AuthContext';
import TokenService from '../api/token';
import { jwtDecode } from "jwt-decode";
import { useNavigate } from 'react-router-dom';

function DanceClasses() {
  const [classes, setClasses] = useState([]);
  const [spots, setSpots] = useState({});
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [dateFilter, setDateFilter] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');
  const { claims } = useContext(AuthContext);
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
      const currentTime = Date.now() / 1000;
      if (decodedToken.exp < currentTime) {
        TokenService.clear();
        navigate('/login');
        return;
      }
      if (!decodedToken.roles?.includes("STUDENT") && !decodedToken.roles?.includes("ADMIN")) {
        navigate('/accessDenied');
        return;
      }
    };

    checkUserAccess();

    const loadClassesAndSpots = async () => {
      try {
        const data = await fetchDanceClasses();
        setClasses(data);
        setCategories([...new Set(data.map(c => c.categoryName))]);
        const spotsData = {};
        await Promise.all(
          data.map(async (danceClass) => {
            const available = await fetchAvailableSpots(danceClass.id);
            spotsData[danceClass.id] = available;
          })
        );
        setSpots(spotsData);
      } catch (error) {
        alert('Failed to load dance classes. Please try again later.');
        console.error('Failed to fetch classes:', error);
      }
    };
    loadClassesAndSpots();
  }, [navigate]);

  const getBookingErrorMessage = (error) => {
    if (error.response) {
      const status = error.response.status;
      const backendMsg = typeof error.response.data === 'string' ? error.response.data : '';
      if (status === 409 && backendMsg.includes('already booked')) {
        return "You have already booked or are already on the waiting list for this class.";
      } else if (status === 403 && backendMsg.includes('full')) {
        return "This class is full. You can subscribe for notifications if a spot opens.";
      } else if (status === 400 && backendMsg.includes('past')) {
        return "You cannot book a class in the past.";
      } else if (status === 400 && backendMsg.includes('cancelled')) {
        return "This class has been cancelled and cannot be booked.";
      } else if (status === 404) {
        return "This class or user could not be found.";
      } else if (backendMsg) {
        return backendMsg;
      }
    }
    return 'Failed to book the class. Please try again.';
  };

  const getNotifyErrorMessage = (error) => {
    if (error.response) {
      const status = error.response.status;
      const backendMsg = typeof error.response.data === 'string' ? error.response.data : '';
      if (status === 409 && backendMsg.includes('already booked')) {
        return "You are already booked or already on the waiting list for this class.";
      } else if (status === 400 && backendMsg.includes('cancelled')) {
        return "This class has been cancelled and cannot accept notifications.";
      } else if (status === 404) {
        return "This class or user could not be found.";
      } else if (backendMsg) {
        return backendMsg;
      }
    }
    return 'Failed to subscribe for notifications. Please try again.';
  };

  // --- FILTERING & SEARCH ---
  const filteredClasses = classes.filter(c => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.categoryName.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !categoryFilter || c.categoryName === categoryFilter;
    const matchesDate = !dateFilter ||
      new Date(c.startTime).toISOString().slice(0, 10) === dateFilter;
    return matchesSearch && matchesCategory && matchesDate;
  });

  // --- SORTING ---
  const sortedClasses = [...filteredClasses].sort((a, b) => {
    if (sortOrder === 'asc') {
      return new Date(a.startTime) - new Date(b.startTime);
    } else {
      return new Date(b.startTime) - new Date(a.startTime);
    }
  });

  const handleBooking = async (danceClassId) => {
    if (!userId) {
      alert('You need to be logged in to book a class.');
      return;
    }
    const danceClass = classes.find(c => c.id === danceClassId);
    if (danceClass && new Date(danceClass.startTime) < new Date()) {
      alert('You cannot book a class that is in the past.');
      return;
    }
    try {
      await bookDanceClass(userId, danceClassId);
      alert('Successfully booked the class!');
      const data = await fetchDanceClasses();
      setClasses(data);
      const spotsData = {};
      await Promise.all(
        data.map(async (danceClass) => {
          const available = await fetchAvailableSpots(danceClass.id);
          spotsData[danceClass.id] = available;
        })
      );
      setSpots(spotsData);
    } catch (error) {
      alert(getBookingErrorMessage(error));
      console.error(error);
    }
  };

  const handleNotifyMe = async (danceClassId) => {
    if (!userId) {
      alert('You need to be logged in to subscribe for notifications.');
      return;
    }
    try {
      await notifyMeForClass(userId, danceClassId);
      alert('You will be notified when a spot is available!');
      const data = await fetchDanceClasses();
      setClasses(data);
      const spotsData = {};
      await Promise.all(
        data.map(async (danceClass) => {
          const available = await fetchAvailableSpots(danceClass.id);
          spotsData[danceClass.id] = available;
        })
      );
      setSpots(spotsData);
    } catch (error) {
      alert(getNotifyErrorMessage(error));
      console.error(error);
    }
  };

  // --- STYLES ---
  const controlBarStyles = {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem',
    margin: '2rem auto 1rem auto',
    width: '95%',
    maxWidth: '1000px',
  };

  const searchInputStyles = {
    padding: '0.5rem 1rem',
    borderRadius: '5px',
    border: '1px solid #8e44ad',
    fontSize: '1rem',
    width: '220px'
  };

  const filterSelectStyles = {
    padding: '0.5rem',
    borderRadius: '5px',
    border: '1px solid #8e44ad',
    fontSize: '1rem'
  };

  const dateInputStyles = {
    padding: '0.5rem',
    borderRadius: '5px',
    border: '1px solid #8e44ad',
    fontSize: '1rem'
  };

  const tableStyles = {
    width: '95%',
    margin: '2rem auto',
    borderCollapse: 'collapse',
    backgroundColor: '#2e003e',
    color: 'white',
    borderRadius: '10px',
    overflow: 'hidden',
  };

  const thStyles = {
    padding: '1rem',
    borderBottom: '2px solid #8e44ad',
    backgroundColor: '#3e065f',
    textAlign: 'left'
  };

  const tdStyles = {
    padding: '1rem',
    borderBottom: '1px solid #8e44ad',
    backgroundColor: '#2e003e',
  };

  const fullStyle = {
    color: '#ff6b6b',
    fontWeight: 'bold',
  };

  const availableStyle = {
    color: '#00ff99',
    fontWeight: 'bold',
  };

  // --- DATE FORMATTER ---
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString(undefined, {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div style={{ paddingTop: '3rem', textAlign: 'center' }}>
      <h2 style={{ color: '#800080', fontSize: '2rem', marginBottom: '1rem' }}>Available Dance Classes</h2>
      <div style={controlBarStyles}>
        <input
          type="text"
          placeholder="Search by name or category..."
          style={searchInputStyles}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          style={filterSelectStyles}
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <input
          type="date"
          style={dateInputStyles}
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
        />
        <select
          value={sortOrder}
          onChange={e => setSortOrder(e.target.value)}
          style={filterSelectStyles}
        >
          <option value="asc">Earliest First</option>
          <option value="desc">Latest First</option>
        </select>
      </div>

      <table style={tableStyles}>
        <thead>
          <tr>
            <th style={thStyles}>Name</th>
            <th style={thStyles}>Category</th>
            <th style={thStyles}>Date</th>
            <th style={thStyles}>Start Time</th>
            <th style={thStyles}>End Time</th>
            <th style={thStyles}>Spots</th>
            <th style={thStyles}>Action</th>
          </tr>
        </thead>
        <tbody>
          {sortedClasses.length === 0 ? (
            <tr>
              <td colSpan="7" style={tdStyles}>
                {dateFilter
                  ? "No classes for that day."
                  : "No classes found."}
              </td>
            </tr>
          ) : (
            sortedClasses.map(danceClass => {
              const totalCapacity = danceClass.capacity;
              const availableSpots = spots[danceClass.id] ?? 0;
              const isFull = availableSpots <= 0;
              const isCancelled = danceClass.status === 'CANCELLED';
              const isPast = new Date(danceClass.startTime) < new Date();

              return (
                <tr key={danceClass.id}>
                  <td style={tdStyles}>{danceClass.name}</td>
                  <td style={tdStyles}>{danceClass.categoryName}</td>
                  <td style={tdStyles}>{formatDate(danceClass.startTime)}</td>
                  <td style={tdStyles}>{new Date(danceClass.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  <td style={tdStyles}>{new Date(danceClass.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                  <td style={tdStyles}>
                    {isCancelled ? (
                      <span style={fullStyle}>Cancelled</span>
                    ) : isFull ? (
                      <span style={fullStyle}>Full</span>
                    ) : (
                      <span style={availableStyle}>
                        {availableSpots}/{totalCapacity}
                      </span>
                    )}
                  </td>
                  <td style={tdStyles}>
                    {isCancelled ? (
                      <span style={{ color: '#ff6b6b' }}>Class is cancelled</span>
                    ) : isFull ? (
                      <button
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#1976d2',
                          color: 'white',
                          border: 'none',
                          borderRadius: '5px',
                          cursor: isPast ? 'not-allowed' : 'pointer'
                        }}
                        onClick={() => handleNotifyMe(danceClass.id)}
                        disabled={isPast}
                        title={isPast ? "This class is in the past." : ""}
                      >
                        Notify me when a spot is available
                      </button>
                    ) : (
                      <button
                        onClick={() => handleBooking(danceClass.id)}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: isPast ? '#cccccc' : '#8e44ad',
                          color: 'white',
                          border: 'none',
                          borderRadius: '5px',
                          cursor: isPast ? 'not-allowed' : 'pointer'
                        }}
                        disabled={isPast}
                        title={isPast ? "You cannot book a class in the past." : ""}
                      >
                        Book
                      </button>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

export default DanceClasses;
