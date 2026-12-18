// src/components/Login.jsx
// This is the Login Form page

import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../services/api';
import styles from './Auth.module.css';
import { mergeGuestCartToServer } from '../services/cartHelper';

function Login() {
    const isResetEnabled = import.meta.env.VITE_ENABLE_PASSWORD_RESET === 'true';
    const [formData, setFormData] = useState({
        usernameOrEmail: '',
        password: ''
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError('');

        try {
            const response = await api.post('/auth/login', formData);

            // Save token and user info
            localStorage.setItem('token', response.data.token);
            localStorage.setItem('username', response.data.username);
            localStorage.setItem('userEmail', response.data.email);
            localStorage.setItem('userId', response.data.userId);
            localStorage.setItem('userType', response.data.userType);
            
            // Merge any guest cart items into the user's server cart
            const returnTo = typeof location.state?.from === 'string' ? location.state.from : '';
            const isBuyNowReturn = returnTo.startsWith('/checkout?buyNow=');
            if (!isBuyNowReturn) await mergeGuestCartToServer();

            // Redirect based on user type
            switch (response.data.userType) {
                case 'Admin':
                    navigate('/admin-dashboard', { replace: true });
                    break;
                case 'Vendor':
                    navigate('/vendor-dashboard', { replace: true });
                    break;
                default:
                    navigate(returnTo.startsWith('/') && returnTo.startsWith('/checkout') ? returnTo : '/customer-dashboard', { replace: true });
            }
        } catch (err) {
            if (err.response) {
                setError(err.response.data.message || 'Login failed');
            } else {
                setError('Network error. Please try again.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles['auth-container']}>
            <div className={styles['auth-card']}>
                <h2>Welcome Back</h2>
                <p>Login to your SellPoint account</p>

                {error && <div className={styles['error-message']} role="alert">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className={styles['form-group']}>
                        <label htmlFor="usernameOrEmail">Username or Email</label>
                        <input
                            type="text"
                            name="usernameOrEmail"
                                id="usernameOrEmail"
                                autoComplete="username"
                            value={formData.usernameOrEmail}
                            onChange={handleChange}
                            required
                            placeholder="Enter username or email"
                        />
                    </div>

                    <div className={styles['form-group']}>
                        <label htmlFor="loginPassword">Password</label>
                        <input
                            type="password"
                            name="password"
                                id="loginPassword"
                                autoComplete="current-password"
                            value={formData.password}
                            onChange={handleChange}
                            required
                            placeholder="Enter password"
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div className={styles['auth-links']}>
                    {isResetEnabled && (
                        <Link to="/forgot-password">Forgot Password?</Link>
                    )}
                    <p>
                        Don't have an account? <Link to="/register">Register here</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
