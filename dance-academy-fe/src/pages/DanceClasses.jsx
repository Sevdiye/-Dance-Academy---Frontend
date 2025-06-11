import React, { useEffect, useState, useContext } from 'react';
import { fetchDanceClasses, bookDanceClass, fetchAvailableSpots, notifyMeForClass } from '../api/classes';
import { AuthContext } from '../context/AuthContext';
import TokenService from '../api/token';
import { jwtDecode } from "jwt-decode";
import { useNavigate } from 'react-router-dom';

function DanceClasses() {
  const [classes, setClasses] = useState([]);
  const [spots, setSpots] = useState({});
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

        // Fetch available spots for each class
        const spotsData = {};
        await Promise.all(
          data.map(async (danceClass) => {
            const available = await fetchAvailableSpots(danceClass.id);
            spotsData[danceClass.id] = available;
          })
        );
        setSpots(spotsData);
      } catch (error) {
        console.error('Failed to fetch classes:', error);
      }
    };
    loadClassesAndSpots();
  }, [navigate]);

  const handleBooking = async (danceClassId) => {
    if (!userId) {
      alert('You need to be logged in to book a class.');
      return;
    }
    try {
      await bookDanceClass(userId, danceClassId);
      alert('Successfully booked the class!');
      // Refresh classes and spots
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
      if (error.response && error.response.data && error.response.data.message) {
        alert(error.response.data.message);
      } else {
        alert('Failed to book the class.');
      }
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
      // Optionally refresh classes and spots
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
      if (error.response && error.response.data && error.response.data.message) {
        alert(error.response.data.message);
      } else {
        alert('Failed to subscribe for notifications.');
      }
      console.error(error);
    }
  };

  const tableStyles = {
    width: '90%',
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

  return (
    <div style={{ paddingTop: '3rem', textAlign: 'center' }}>
      <h2 style={{ color: '#800080', fontSize: '2rem', marginBottom: '1rem' }}>Available Dance Classes</h2>
      <table style={tableStyles}>
        <thead>
          <tr>
            <th style={thStyles}>Name</th>
            <th style={thStyles}>Category</th>
            <th style={thStyles}>Start Time</th>
            <th style={thStyles}>End Time</th>
            <th style={thStyles}>Spots</th>
            <th style={thStyles}>Action</th>
          </tr>
        </thead>
        <tbody>
          {classes.length === 0 ? (
            <tr>
              <td colSpan="6" style={tdStyles}>Loading classes...</td>
            </tr>
          ) : (
            classes.map(danceClass => {
              const totalCapacity = danceClass.capacity;
              const availableSpots = spots[danceClass.id] ?? 0;
              const isFull = availableSpots <= 0;
              const isCancelled = danceClass.status === 'CANCELLED';

              return (
                <tr key={danceClass.id}>
                  <td style={tdStyles}>{danceClass.name}</td>
                  <td style={tdStyles}>{danceClass.categoryName}</td>
                  <td style={tdStyles}>{new Date(danceClass.startTime).toLocaleString()}</td>
                  <td style={tdStyles}>{new Date(danceClass.endTime).toLocaleString()}</td>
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
                          cursor: 'pointer'
                        }}
                        onClick={() => handleNotifyMe(danceClass.id)}
                      >
                        Notify me when a spot is available
                      </button>
                    ) : (
                      <button
                        onClick={() => handleBooking(danceClass.id)}
                        style={{
                          padding: '0.5rem 1rem',
                          backgroundColor: '#8e44ad',
                          color: 'white',
                          border: 'none',
                          borderRadius: '5px',
                          cursor: 'pointer'
                        }}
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
