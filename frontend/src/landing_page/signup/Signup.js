import React, { useState } from 'react';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3002';
const DASHBOARD_URL = process.env.REACT_APP_DASHBOARD_URL || 'http://localhost:3001';

function Signup() {
    const [isLogin, setIsLogin] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        pan: '',
        password: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [authToken, setAuthToken] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        if (error) setError('');
    };

    const toggleMode = () => {
        setIsLogin(!isLogin);
        setError('');
        setSuccess('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        setSuccess('');

        try {
            if (isLogin) {
                const res = await axios.post(`${API_URL}/api/auth/login`, {
                    email: formData.email,
                    password: formData.password,
                });
                localStorage.setItem('tradixToken', res.data.token);
                localStorage.setItem('tradixUser', JSON.stringify(res.data.user));
                setAuthToken(res.data.token);
                setSuccess(`Welcome back, ${res.data.user.name}!`);
            } else {
                const res = await axios.post(`${API_URL}/api/auth/register`, formData);
                localStorage.setItem('tradixToken', res.data.token);
                localStorage.setItem('tradixUser', JSON.stringify(res.data.user));
                setAuthToken(res.data.token);
                setSuccess(`Account created for ${res.data.user.name} with ₹1,00,000 virtual funds!`);
                setFormData({ name: '', email: '', phone: '', pan: '', password: '' });
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    'Something went wrong. Please check your details and try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="container">
            <div className="row p-5 mt-5 mb-5 justify-content-center">
                <div className="col-md-6">
                    <div className="text-center mb-4">
                        <img src="media/images/signup.png" alt="signup" style={{ width: "50%" }} />
                        <h4 className="mt-3">
                            {isLogin ? "Login to your Tradix account" : "Open a free demat account"}
                        </h4>
                        <p className="text-muted">
                            {isLogin
                                ? "Access your portfolio, orders, and market watchlist."
                                : "Start investing in stocks, derivatives, mutual funds and more."}
                        </p>
                    </div>

                    {error && (
                        <div className="alert alert-danger" role="alert">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="alert alert-success" role="alert">
                            {success}{" "}
                            <a
                                href={
                                    authToken
                                        ? `${DASHBOARD_URL}#token=${encodeURIComponent(authToken)}`
                                        : DASHBOARD_URL
                                }
                                className="alert-link"
                            >
                                Open Tradix Dashboard
                            </a>
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        {!isLogin && (
                            <div className="mb-3">
                                <label className="form-label">Full Name</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        )}

                        <div className="mb-3">
                            <label className="form-label">Email Address</label>
                            <input
                                type="email"
                                className="form-control"
                                name="email"
                                placeholder="Enter your email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {!isLogin && (
                            <>
                                <div className="mb-3">
                                    <label className="form-label">Phone Number</label>
                                    <input
                                        type="tel"
                                        className="form-control"
                                        name="phone"
                                        placeholder="Enter your 10-digit mobile number"
                                        value={formData.phone}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label className="form-label">PAN Number</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        name="pan"
                                        placeholder="Enter your PAN (e.g. ABCDE1234F)"
                                        value={formData.pan}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </>
                        )}

                        <div className="mb-3">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                className="form-control"
                                name="password"
                                placeholder={isLogin ? "Enter your password" : "Create a password"}
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="d-grid mt-4">
                            <button type="submit" className="btn btn-primary btn-lg" disabled={isSubmitting}>
                                {isSubmitting
                                    ? (isLogin ? "Logging in..." : "Creating Account...")
                                    : (isLogin ? "Login" : "Create Account")}
                            </button>
                        </div>

                        <p className="text-center mt-3 mb-0">
                            {isLogin ? "New to Tradix? " : "Already have an account? "}
                            <button
                                type="button"
                                className="btn btn-link p-0 align-baseline"
                                onClick={toggleMode}
                            >
                                {isLogin ? "Create Account" : "Login"}
                            </button>
                        </p>

                        <p className="text-center text-muted mt-3" style={{ fontSize: "12px" }}>
                            By creating an account, you agree to our{" "}
                            <a href="#">Terms & Conditions</a> and{" "}
                            <a href="#">Privacy Policy</a>.
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default Signup;