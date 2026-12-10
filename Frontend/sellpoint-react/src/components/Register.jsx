// src/components/Register.jsx

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import styles from './Auth.module.css';

function Register() {
    const [formData, setFormData] = useState({
        // Basic fields (all users)
        firstName: '',
        lastName: '',
        email: '',
        username: '',
        password: '',
        confirmPassword: '',
        userType: 'Customer',

        // Optional for all
        phoneNumber: '',
        dateOfBirth: '',

        // Vendor fields
        businessName: '',
        taxID: '',
        businessPhone: '',
        businessEmail: '',
        website: '',
        businessDescription: '',

        // Admin fields
        department: '',
        jobTitle: ''
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleUserTypeChange = (e) => {
        const newType = e.target.value;
        setFormData({
            ...formData,
            userType: newType,
            // Reset fields based on selection
            ...(newType === 'Customer' ? {
                businessName: '', taxID: '', businessPhone: '', businessEmail: '', website: '', businessDescription: '',
                department: '', jobTitle: ''
            } : newType === 'Vendor' ? {
                department: '', jobTitle: ''
            } : { // Admin
                businessName: '', taxID: '', businessPhone: '', businessEmail: '', website: '', businessDescription: ''
            })
        });
    };

    const validateForm = () => {
        // Password validation
        if (formData.password !== formData.confirmPassword) {
            setError("Passwords don't match!");
            return false;
        }

        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters");
            return false;
        }

        // Vendor-specific validation
if (formData.userType === 'Vendor') {
    if (!formData.businessName?.trim()) {
        setError("Business Name is required for vendors");
        return false;
    }
    if (!formData.taxID?.trim()) {
        setError("Tax ID / VAT Number is required for vendors");
        return false;
    }
    // Documents are optional – skip validation
}

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);
        setError('');
        setSuccess('');

        try {
            await api.post('/auth/register', formData);
            setSuccess('Registration successful! Redirecting to login...');
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className={styles['auth-container']}>
                <div className={styles['auth-card']}>
                    <h2>Registration Successful!</h2>
                    <div className={styles['success-message']}>{success}</div>
                    <p>Redirecting you to login page...</p>
                    <p className={styles['auth-link']}>
                        <Link to="/login">Click here if not redirected</Link>
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles['auth-container']}>
            <div className={styles['auth-card']}>
                <h2>Create Account</h2>
                <p>Join SellPoint marketplace</p>

                {error && <div className={styles['error-message']} role="alert">{error}</div>}

                <form onSubmit={handleSubmit}>
                    {/* Basic Fields */}
                    <div className={styles['form-row']}>
                        <div className={styles['form-group']}>
                            <label htmlFor="firstName">First Name *</label>
                            <input
                                type="text"
                                name="firstName"name="firstName"
                                id="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                                placeholder="John"
                            />
                        </div>

                        <div className={styles['form-group']}>
                            <label htmlFor="lastName">Last Name *</label>
                            <input
                                type="text"
                                name="lastName"name="lastName"
                                id="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                                placeholder="Doe"
                            />
                        </div>
                    </div>

                    <div className={styles['form-group']}>
                        <label htmlFor="email">Email *</label>
                        <input
                            type="email"
                            name="email"name="email"
                                id="email"
                            value={formData.email}
                            onChange={handleChange}
                            required
                            placeholder="john@example.com"
                        />
                    </div>

                    <div className={styles['form-group']}>
                        <label htmlFor="username">Username *</label>
                        <input
                            type="text"
                            name="username"name="username"
                                id="username"
                            value={formData.username}
                            onChange={handleChange}
                            required
                            placeholder="johndoe"
                        />
                    </div>

                    {/* User Type Selection */}
                    <div className={styles['form-group']}>
                        <label htmlFor="userType">Register as *</label>
                        <select
                            name="userType"name="userType"
                                id="userType"
                            value={formData.userType}
                            onChange={handleUserTypeChange}
                            required
                            className={styles['form-select']}
                        >
                            <option value="Customer">Customer</option>
                            <option value="Vendor">Vendor</option>
                        </select>
                    </div>

                    {/* Optional fields for all */}
                    <div className={styles['form-row']}>
                        <div className={styles['form-group']}>
                            <label htmlFor="phoneNumber">Phone Number (Optional)</label>
                            <input
                                type="tel"
                                name="phoneNumber"name="phoneNumber"
                                id="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                placeholder="123-456-7890"
                            />
                        </div>

                        <div className={styles['form-group']}>
                            <label htmlFor="dateOfBirth">Date of Birth (Optional)</label>
                            <input
                                type="date"
                                name="dateOfBirth"name="dateOfBirth"
                                id="dateOfBirth"
                                value={formData.dateOfBirth}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    {/* Vendor Specific Fields */}
                    {formData.userType === 'Vendor' && (
                        <div className={styles['vendor-fields']}>
                            <h3 className={styles['section-heading']}>Business Information</h3>

                            <div className={styles['form-group']}>
                                <label htmlFor="businessName">Business Name *</label>
                                <input
                                    type="text"
                                    name="businessName"name="businessName"
                                id="businessName"
                                    value={formData.businessName}
                                    onChange={handleChange}
                                    required
                                    placeholder="Your Business Name"
                                />
                            </div>

                            <div className={styles['form-group']}>
                                <label htmlFor="taxID">Tax ID / VAT Number *</label>
                                <input
                                    type="text"
                                    name="taxID"name="taxID"
                                id="taxID"
                                    value={formData.taxID}
                                    onChange={handleChange}
                                    required
                                    placeholder="XX-XXXXXXX"
                                />
                                <small>Format: XX-XXXXXXX</small>
                            </div>

                            <div className={styles['form-row']}>
                                <div className={styles['form-group']}>
                                    <label htmlFor="businessPhone">Business Phone</label>
                                    <input
                                        type="tel"
                                        name="businessPhone"name="businessPhone"
                                id="businessPhone"
                                        value={formData.businessPhone}
                                        onChange={handleChange}
                                        placeholder="Business phone"
                                    />
                                </div>

                                <div className={styles['form-group']}>
                                    <label htmlFor="businessEmail">Business Email</label>
                                    <input
                                        type="email"
                                        name="businessEmail"name="businessEmail"
                                id="businessEmail"
                                        value={formData.businessEmail}
                                        onChange={handleChange}
                                        placeholder="business@email.com"
                                    />
                                </div>
                            </div>

                            <div className={styles['form-group']}>
                                <label htmlFor="website">Website (Optional)</label>
                                <input
                                    type="url"
                                    name="website"name="website"
                                id="website"
                                    value={formData.website}
                                    onChange={handleChange}
                                    placeholder="https://yourbusiness.com"
                                />
                            </div>

                            <div className={styles['form-group']}>
                                <label htmlFor="businessDescription">Business Description</label>
                                <textarea
                                    name="businessDescription"name="businessDescription"
                                id="businessDescription"
                                    value={formData.businessDescription}
                                    onChange={handleChange}
                                    placeholder="Describe your business..."
                                    rows="3"
                                />
                            </div>
                        </div>
                    )}

                    {/* Admin Specific Fields */}
                    {formData.userType === 'Admin' && (
                        <div className={styles['admin-fields']}>
                            <h3 style={{ margin: '20px 0 10px', color: '#4a5568' }}>Administrator Information</h3>

                            <div className={styles['form-row']}>
                                <div className={styles['form-group']}>
                                    <label htmlFor="department">Department</label>
                                    <input
                                        type="text"
                                        name="department"name="department"
                                id="department"
                                        value={formData.department}
                                        onChange={handleChange}
                                        placeholder="e.g., IT, Sales, Management"
                                    />
                                </div>

                                <div className={styles['form-group']}>
                                    <label htmlFor="jobTitle">Job Title</label>
                                    <input
                                        type="text"
                                        name="jobTitle"name="jobTitle"
                                id="jobTitle"
                                        value={formData.jobTitle}
                                        onChange={handleChange}
                                        placeholder="e.g., System Admin, Manager"
                                    />
                                </div>
                            </div>

                            <div className={styles['info-box']} style={{ background: '#fff3cd', borderColor: '#ffc107' }}>
                                <p style={{ color: '#856404' }}>
                                    <strong>Note:</strong> Admin accounts have full system access. Use responsibly.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Password Fields */}
                    <div className={styles['form-row']}>
                        <div className={styles['form-group']}>
                            <label htmlFor="password">Password *</label>
                            <input
                                type="password"
                                name="password"name="password"
                                id="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                placeholder="••••••••"
                                minLength="6"
                            />
                        </div>

                        <div className={styles['form-group']}>
                            <label htmlFor="confirmPassword">Confirm Password *</label>
                            <input
                                type="password"
                                name="confirmPassword"name="confirmPassword"
                                id="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                                placeholder="••••••••"
                                minLength="6"
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? 'Creating Account...' :
                            formData.userType === 'Vendor' ? 'Submit Vendor Application' :
                                formData.userType === 'Admin' ? 'Create Admin Account' : 'Register'}
                    </button>
                </form>

                <p className={styles['auth-link']}>
                    Already have an account? <Link to="/login">Login here</Link>
                </p>
            </div>
        </div>
    );
}

export default Register;
