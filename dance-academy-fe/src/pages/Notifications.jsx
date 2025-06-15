import React, { useEffect, useState } from "react";
import {
  fetchNotifications,
  markNotificationAsRead,
  fetchUnreadCount,
} from "../api/notifications";
import TokenService from "../api/token";
import { connectWebSocket, disconnectWebSocket } from "../api/websocket";

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("UNREAD"); // or "READ", "ALL"
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);
  const pageSize = 5;

  const userId = TokenService.getClaims()?.userId;

  useEffect(() => {
    if (userId) {
      loadNotifications();
      loadUnreadCount();
    }
    const socket = connectWebSocket(
          userId,
          () => {
            loadNotifications();
            loadUnreadCount();
          },
          () => {
            loadNotifications();
            loadUnreadCount();
          }
        );
    
        return () => {
          disconnectWebSocket(socket);
        };
  }, [filter, page]);

  const loadNotifications = async () => {
    try {
      const result = await fetchNotifications(filter, page+1, pageSize);
      setNotifications(result.notifications);
      setTotalPages(result.totalPages);
    } catch (error) {
      console.error("Error loading notifications:", error);
    }
  };

  const loadUnreadCount = async () => {
    try {
      const count = await fetchUnreadCount(userId);
      setUnreadCount(count);
    } catch (error) {
      console.error("Error loading unread count:", error);
    }
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId);
      loadNotifications();
      loadUnreadCount();
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "700px", margin: "auto" }}>
      <h2>My Notifications</h2>
      <div style={{ marginBottom: "1rem" }}>
        <strong>Unread:</strong> {unreadCount}
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <label>Filter: </label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="UNREAD">Unread</option>
          <option value="READ">Read</option>
        </select>
      </div>

      {notifications.length === 0 ? (
        <p>No notifications found.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {notifications.map((n) => (
            <li
              key={n.id}
              style={{
                background: n.read === false ? "#f9f9cc" : "#eee",
                padding: "1rem",
                marginBottom: "0.5rem",
                borderRadius: "8px",
              }}
            >
              <p><strong>{n.title}</strong></p>
              <p>{n.message}</p>
              <p style={{ fontSize: "0.9em", color: "gray" }}>
                {new Date(n.date).toLocaleString()}
              </p>
              {n.read === false && (
                <button onClick={() => handleMarkAsRead(n.id)}>
                  Mark as Read
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      Pagination Controls
      <div style={{ marginTop: "1rem" }}>
        <button
          onClick={() => setPage((prev) => Math.max(prev - 1, 0))}
          disabled={page === 0}
        >
          Previous
        </button>
        <span style={{ margin: "0 1rem" }}>
          Page {page + 1} of {totalPages}
        </span>
        <button
          onClick={() => setPage((prev) => Math.min(prev + 1, totalPages - 1))}
          disabled={page + 1 >= totalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Notifications;
