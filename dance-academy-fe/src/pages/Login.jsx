import React from 'react';
import LoginForm from '../components/forms/LoginForm';
import '../components/forms/LoginForm.css';

function Login() {
  return (
    <div className="login-page">
      <h1 className="login-title" style={{ color: '#800080' }}>Login to Your Account</h1>
      <LoginForm />
    </div>
  );
}

export default Login;
