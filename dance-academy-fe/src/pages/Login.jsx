import React from 'react';
import LoginForm from '../components/forms/LoginForm';
import '../components/forms/LoginForm.css';

function Login() {
  return (
    <div className="login-page">
      <h2 className="login-title">Log In to Your Account</h2>
      <LoginForm />
    </div>
  );
}

export default Login;
