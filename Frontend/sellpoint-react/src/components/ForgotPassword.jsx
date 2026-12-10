// src/components/ForgotPassword.jsx
// This is the Forgot Password page

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './Auth.module.css';

function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [resetToken, setResetToken] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setError('');
        setMessage('');

        try {
            const response = await api.post('/auth/forgot-password', { email });

            setMessage(response.data.message || 'Password reset request processed.');
            setResetToken(response.data.resetToken || '');
            setSubmitted(true);
        } catch (err) {
            if (err.response) {
                setError(err.response.data.message || 'Email not found');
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
                <h2>Reset Password</h2>

                {!submitted ? (
                    <>
                        <p>Enter the email address associated with your account. In local Development, the reset link will be shown here because email delivery is not configured.</p>

                        {error && <div className={styles['error-message']} role="alert">{error}</div>}

                        <form onSubmit={handleSubmit}>
                            <div className={styles['form-group']}>
                                <label htmlFor="forgotEmail">Email Address</label>
                                <input
                                    id="forgotEmail"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="john@example.com"
                                />
                            </div>

                            <button type="submit" disabled={loading}>
                                {loading ? 'Sending...' : 'Send Reset Link'}
                            </button>
                        </form>
                    </>
                ) : (
                    <div className={styles['success-message']}>
                        <p>{message}</p>
                        {resetToken ? (
                            <div className={styles['info-box']}>
                                <strong>Development reset link</strong>
                                <p>Email delivery is not configured. Use this local demonstration link to complete the password reset.</p>
                                <p>
                                    <Link to={`/reset-password?token=${encodeURIComponent(resetToken)}`}>
                                        Open password reset page
                                    </Link>
                                </p>
                                <small>Development-only reset token (valid for 24 hours): {resetToken}</small>
                            </div>
                        ) : (
                            <p>No reset link was generated. In the local demo, make sure the email belongs to an existing account.</p>
                        )}
                    </div>
                )}

                <p className={styles['auth-link']}>
                    <Link to="/login">Back to Login</Link>
                </p>
            </div>
        </div>
    );
}

export default ForgotPassword;