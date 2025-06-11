import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthenticationService from '../../api/authentication';
import { fetchMemberships as fetchMembershipsFromApi } from '../../api/memberships';
import './RegisterForm.css';

function RegisterForm() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    membershipId: '',
  });

  const [memberships, setMemberships] = useState([]);
  const [error, setError] = useState(null);
  const formRef = useRef(null);
  const navigate = useNavigate();
const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{10,}$/;
  useEffect(() => {
    const loadMemberships = async () => {
      try {
        const data = await fetchMembershipsFromApi();
        setMemberships(data);
      } catch (err) {
        console.error('Failed to load memberships', err);
      }
    };
    loadMemberships();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    const { firstName, lastName, email, password, membershipId } = form;

    if (!firstName || !lastName || !email || !password || !membershipId) {
      setError('All fields are required.');
      return;
    }
 if (!passwordRegex.test(password)) {
    setError(
      'Password must be at least 10 characters long and include an uppercase letter, lowercase letter, number, and special character.'
    );
    return;
  }
    try {
      await AuthenticationService.register(
        firstName,
        lastName,
        email,
        password,
        Number(membershipId)
      );
      navigate('/account');
    } catch (e) {
      console.error(e);
      setError('Registration failed. Please check your details.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="register-form" ref={formRef}>
      {error && <div className="register-error">{error}</div>}

      <div className="input-group">
        <label htmlFor="firstName">First Name:</label>
        <input name="firstName" type="text" value={form.firstName} onChange={handleChange} required />
      </div>

      <div className="input-group">
        <label htmlFor="lastName">Last Name:</label>
        <input name="lastName" type="text" value={form.lastName} onChange={handleChange} required />
      </div>

      <div className="input-group">
        <label htmlFor="email">Email:</label>
        <input name="email" type="email" value={form.email} onChange={handleChange} required />
      </div>

      <div className="input-group">
        <label htmlFor="password">Password:</label>
        <input name="password" type="password" value={form.password} onChange={handleChange} required />
      </div>

      <div className="input-group">
        <label htmlFor="membershipId">Membership:</label>
        <select name="membershipId" value={form.membershipId} onChange={handleChange} required>
          <option value="">Select Membership</option>
          {memberships.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} (€{m.price})
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className="submit-button">Sign Up</button>
    </form>
  );
}

export default RegisterForm;
