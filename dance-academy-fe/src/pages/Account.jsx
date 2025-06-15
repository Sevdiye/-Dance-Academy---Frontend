import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserService } from '../api/user';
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
        TokenService.clear();
        navigate('/login');
      }
    };

    checkToken();
  }, [navigate]);

  useEffect(() => {
    const fetchAccount = async () => {
      if (id) {
        try {
          const accountData = await UserService.getUserById(id);
          setAccount(accountData);
        } catch (err) {
          console.error("Failed to load account info:", err);
        }
      }
    };
    fetchAccount();
  }, [id]);

  if (!account) {
    return <div style={{ textAlign: 'center', marginTop: '2rem' }}>Loading...</div>;
  }

  return (
    <div
      style={{
        padding: '20px',
        maxWidth: '500px',
        margin: '40px auto',
        border: '1px solid #ddd',
        borderRadius: '8px',
        backgroundColor: '#f9f9f9',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      <h1 style={{ fontSize: '24px', marginBottom: '20px', textAlign: 'center' }}>
        Account Information
      </h1>
      <p><strong>First Name:</strong> {account.firstName}</p>
      <p><strong>Last Name:</strong> {account.lastName}</p>
      <p><strong>Email:</strong> {account.email}</p>
      
    </div>
  );
};

export default Account;
