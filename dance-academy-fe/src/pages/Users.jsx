import React, { useEffect, useState } from "react";
import { fetchUsers } from "../api/user";
import { useNavigate } from 'react-router-dom';
import TokenService from "../api/token";
import { jwtDecode } from "jwt-decode";


function Users() {
  const [users, setUsers] = useState([]);
   const navigate = useNavigate(); 
  useEffect(() => {
    const checkUserAccess = () => {
            const token = TokenService.getAccessToken();

            // 1. If no token, redirect to login
            if (!token) {
                navigate('/login');
                return;
            }

            // 2. Decode the token and check for expiration
            const decodedToken = jwtDecode(token);
            const currentTime = Date.now() / 1000;
            if (decodedToken.exp < currentTime) {
                TokenService.clear();
                navigate('/login'); // Redirect if token is expired
                return;
            }

            // 3. If user doesn't have "amazing" role, redirect to /accessDenied
           if (!decodedToken.roles || !decodedToken.roles.includes("ADMIN")) {
  navigate('/accessDenied');
  return;
            }
        };

        checkUserAccess();
    
    const loadData = async () => {
      const data = await fetchUsers();
      setUsers(data);
    };
    loadData();
  }, []);

  return (
    <div className="users-container">
      <h2>All Users</h2>
      {users.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Name</th>
              <th>Role</th>
              <th>Membership</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td data-label="Email">{user.email}</td>
<td data-label="Name">{user.firstName} {user.lastName}</td>
<td data-label="Role">{user.userRole}</td>
<td data-label="Membership">{user.membershipType}</td>

              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Users;
