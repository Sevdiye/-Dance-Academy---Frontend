import React, { useEffect, useState } from "react";
import { useNavigate } from 'react-router-dom';
import TokenService from "../api/token";
import { jwtDecode } from "jwt-decode";
import {
  fetchBookingCountPerCategory,
  fetchAverageOccupancyPerCategory
} from "../api/statistics";
import { Bar, Pie } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

function Stats() {
  const [bookingCountData, setBookingCountData] = useState([]);
  const [occupancyData, setOccupancyData] = useState([]);
  const [popularClassesData, setPopularClassesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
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
      if (!decodedToken.roles || !decodedToken.roles.includes("ADMIN")) {
        navigate('/accessDenied');
        return;
      }
    };

    checkUserAccess();

    const loadStats = async () => {
      setLoading(true);
      setError("");
      try {
        const [bookingCounts, occupancy, popular] = await Promise.all([
          fetchBookingCountPerCategory(),
          fetchAverageOccupancyPerCategory(),
        ]);
        setBookingCountData(bookingCounts);
        setOccupancyData(occupancy);
      } catch (err) {
        setError("Failed to load statistics.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadStats();
  }, [navigate]);

  // Chart.js data configs
  const bookingCountChart = {
    labels: bookingCountData.map(item => item.category),
    datasets: [
      {
        label: "Bookings",
        data: bookingCountData.map(item => item.bookingCount),
        backgroundColor: "#8e44ad"
      }
    ]
  };

  const occupancyChart = {
    labels: occupancyData.map(item => item.category),
    datasets: [
      {
        label: "Average Occupancy (%)",
        data: occupancyData.map(item => Math.round(item.avgOccupancy * 100)),
        backgroundColor: "#00b894"
      }
    ]
  };

  

  return (
    <div className="admin-stats-container" style={{ maxWidth: 900, margin: "2rem auto", padding: "1rem" }}>
      <h2>Dance Academy Statistics</h2>
      {loading ? (
        <p>Loading statistics...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : (
        <>
          <section style={{ marginBottom: "2rem" }}>
            <h3>Number of Bookings Per Category</h3>
            <Bar data={bookingCountChart} options={{
              responsive: true,
              plugins: { legend: { display: false } }
            }} />
          </section>
          <section style={{ marginBottom: "2rem" }}>
            <h3>Average Class Occupancy Per Category</h3>
            <Bar data={occupancyChart} options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: { y: { max: 100, min: 0, title: { display: true, text: '%' } } }
            }} />
          </section>
          
        </>
      )}
    </div>
  );
}

export default Stats;
