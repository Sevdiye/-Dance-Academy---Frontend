import React, { useContext, useEffect, useId, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import "./Header.css";
import { AuthContext } from "../context/AuthContext";

import TokenService from "../api/token";
import { fetchUnreadCount } from "../api/notifications";
import { connectWebSocket, disconnectWebSocket } from "../api/websocket";

const Header = () => {
  const { claims, signOut } = useContext(AuthContext);

  const [unreadCount, setUnreadCount] = useState(0);
  const userId = TokenService.getClaims()?.userId;

  useEffect(() => {
    if (!claims) return;
    const fetchUnreadNotifications = async () => {
      const count = await fetchUnreadCount(userId);
      setUnreadCount(count);
    };

    fetchUnreadNotifications();
    const socket = connectWebSocket(
      userId,
      () => {
        loadUnreadCount()
      },
      () => {
        loadUnreadCount()
      }
    );

    return () => {
      disconnectWebSocket(socket);
    };
  }, [claims]);

  const loadUnreadCount = async () => {
      try {
        const count = await fetchUnreadCount(userId);
        setUnreadCount(count);
      } catch (error) {
        console.error("Error loading unread count:", error);
      }
    };

  return (
    <header className="main-header">
      <div className="nav-container">
        <div className="nav-center">
          <h1>Dance Academy</h1>
        </div>

        <nav className="nav-left">
          <NavLink to="/">Home</NavLink>

          {claims ? (
            <>
              {claims.roles.includes("ADMIN") && (
                <>
                  <NavLink to="/users">Users</NavLink>
                  <NavLink to="/categories">Category</NavLink>
                  <NavLink to="/manageClasses">Classes</NavLink>
                  <NavLink to="/stats">Statistics</NavLink>
                </>
              )}

              {claims.roles.includes("STUDENT") && (
                <>
                  <NavLink to="/classes">Classes</NavLink>
                  <NavLink to="/my-bookings">My Bookings</NavLink>
                  <NavLink to="/notifications">
                    Notifications
                    <span>({unreadCount})</span>
                  </NavLink>
                </>
              )}

              <NavLink to="/account">Account</NavLink>

              <NavLink to="/login">
                <button onClick={signOut}>Log Out</button>
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/signup">Sign up</NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
