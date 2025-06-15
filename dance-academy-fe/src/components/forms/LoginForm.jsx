import React, { useContext, useState, useRef } from 'react'; 
import AuthenticationService from '../../api/authentication';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import TokenService from '../../api/token'; 
import './LoginForm.css';

function LoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate(); 
    const { signIn } = useContext(AuthContext);
    const [error, setError] = useState(null);
    const formRef = useRef(null);

    const handleChange = (e) => {
        const { id, value } = e.target;
        if (id === "email") setEmail(value);
        else if (id === "password") setPassword(value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (!email || !password) {
            setError("Email and password are required.");
            return;
        }

        try {
            const accessToken = await AuthenticationService.login(email, password);
            signIn(TokenService.getAccessToken());
            navigate('/account');
        } catch (e) {
            setError("Login failed. Please check your credentials.");
        }
    };

    return (
        <form onSubmit={handleSubmit} className="login-form" ref={formRef}>
            {error && <div className="login-error">{error}</div>}
            <div className="input-group">
                <label htmlFor="email">Email:</label>
                <input
                    type="email"
                    id="email"
                    value={email} 
                    onChange={handleChange} 
                    required
                />
            </div>
            <div className="input-group">
                <label htmlFor="password">Password:</label>
                <input
                    type="password"
                    id="password"
                    value={password} 
                    onChange={handleChange} 
                    required
                />
            </div>
            <button type="submit" className="submit-button">Log In</button>
        </form>
    );
}

export default LoginForm;