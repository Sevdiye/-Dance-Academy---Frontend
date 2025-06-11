import React from 'react';
import RegisterForm from '../components/forms/RegisterForm';
import '../components/forms/RegisterForm.css';

function Register() {
  return (
    <div className="register-page">
      <h1 className="login-title" style={{ color: '#800080' }}>Create a New Account</h1>
      <RegisterForm />
    </div>
  );
}

export default Register;
