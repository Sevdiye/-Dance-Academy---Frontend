import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserService } from '../api/user';
import { Link } from "react-router-dom";
import TokenService from '../api/token';
import { AuthContext } from '../context/AuthContext';
import { jwtDecode } from "jwt-decode";

const Account = () => {
  const { claims } = useContext(AuthContext);
  const navigate = useNavigate();

  const [account, setAccount] = useState(null);
  const id = TokenService.getClaims()?.userId;

  useEffect(() => {
    const checkToken = () => {
      const token = TokenService.getAccessToken();
      if (!token) {
        navigate('/login'); 
        return;
      }

      const decodedToken = jwtDecode(token);
      const currentTime = Date.now() / 1000; 
      if (decodedToken.exp < currentTime) {
        TokenManager.clear(); 
        navigate('/login'); 
      }
    };

    checkToken();
  }, [navigate]);

  useEffect(() => {
    const fetchAccount = async () => {
      if (id) {
        const accountData = await UserService.getUserById(id);
        setAccount(accountData);
      }
    };
    fetchAccount();
  }, [id]);

  if (!account) {
    return <div>Loading...</div>;
  }

  return (
     <div className="account-page">
    <h1>Account Information</h1>
    <p><strong>First Name:</strong> {account.firstName}</p>
    <p><strong>Last Name:</strong> {account.lastName}</p>
    <p><strong>Email:</strong> {account.email}</p>
    <Link to="/change-password" className="text-blue-500 underline">Change Password</Link>
  </div>
  );
}

export default Account;