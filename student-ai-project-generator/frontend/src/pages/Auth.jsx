import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../services/api';
import toast from 'react-hot-toast';
import { Mail, Lock, ArrowRight, Loader2 } from 'lucide-react';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true); // Toggle between Login and Signup
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // Login State
    const [loginIdentifier, setLoginIdentifier] = useState('');
    const [loginPassword, setLoginPassword] = useState('');

    // Signup State
    const [signupData, setSignupData] = useState({
        username: '',
        email: '',
        phone_number: '',
        password: ''
    });

    // OTP State (Legacy/Alternative)
    const [showOtp, setShowOtp] = useState(false);
    const [otpEmail, setOtpEmail] = useState('');
    const [otp, setOtp] = useState('');


    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await auth.loginPassword(loginIdentifier, loginPassword);
            if (res.data.require_2fa) {
                // Handle 2FA if needed (not fully implemented in this UI update yet, preserving structure)
                toast.error("2FA required - specific UI not yet implemented in this view");
            } else {
                localStorage.setItem('token', res.data.access_token);
                toast.success('Login successful!');
                navigate('/dashboard');
            }
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    const handleSignup = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await auth.signup(signupData);
            toast.success('Account created! Please login.');
            setIsLogin(true);
        } catch (error) {
            toast.error(error.response?.data?.detail || 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    // Legacy OTP Flow (Optional: can be kept as "Login with OTP")
    const handleSendOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await auth.login(otpEmail);
            toast.success(`OTP sent! (Dev mode: use 123456)`);
        } catch (error) {
            toast.error('Failed to send OTP.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await auth.verify(otpEmail, otp);
            localStorage.setItem('token', res.data.access_token);
            toast.success('Login successful!');
            navigate('/dashboard');
        } catch (error) {
            toast.error('Invalid OTP');
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="max-w-md mx-auto mt-20 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 transition-colors">
            <div className="flex justify-center mb-6">
                <div className="bg-gray-100 dark:bg-gray-700 p-1 rounded-lg inline-flex">
                    <button
                        onClick={() => { setIsLogin(true); setShowOtp(false); }}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${isLogin && !showOtp ? 'bg-white dark:bg-gray-600 shadow-sm text-primary dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'}`}
                    >
                        Login
                    </button>
                    <button
                        onClick={() => { setIsLogin(false); setShowOtp(false); }}
                        className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${!isLogin ? 'bg-white dark:bg-gray-600 shadow-sm text-primary dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'}`}
                    >
                        Sign Up
                    </button>
                </div>
            </div>

            <h2 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-white transition-colors">
                {isLogin ? (showOtp ? 'Verify OTP' : 'Welcome Back') : 'Create Account'}
            </h2>

            {isLogin ? (
                showOtp ? (
                    otpEmail ? (
                        // Step 2: Enter OTP
                        <form onSubmit={handleVerifyOtp} className="space-y-4">
                            <p className="text-center text-gray-500 dark:text-gray-400 text-sm transition-colors">OTP sent to <strong>{otpEmail}</strong></p>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 transition-colors">Enter OTP</label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                                    <input
                                        type="text"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none tracking-widest text-center text-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white transition-colors"
                                        placeholder="123456"
                                        required
                                        autoFocus
                                    />
                                </div>
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-secondary text-white py-2 rounded-lg font-semibold hover:bg-green-600 transition flex justify-center items-center gap-2">
                                {loading ? <Loader2 className="animate-spin" /> : 'Verify & Login'}
                            </button>
                            <button type="button" onClick={() => { setOtpEmail(''); setOtp(''); }} className="w-full text-sm text-gray-500 hover:text-gray-700 mt-2">← Change Email</button>
                        </form>
                    ) : (
                        // Step 1: Enter Email for OTP
                        <form onSubmit={handleSendOtp} className="space-y-4">
                            <p className="text-center text-gray-500 dark:text-gray-400 text-sm">We'll send a one-time password to your email.</p>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                                    <input
                                        type="email"
                                        value={otpEmail}
                                        onChange={(e) => setOtpEmail(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        placeholder="you@university.edu"
                                        required
                                        autoFocus
                                    />
                                </div>
                            </div>
                            <button type="submit" disabled={loading} className="w-full bg-secondary text-white py-2 rounded-lg font-semibold hover:bg-green-600 transition flex justify-center items-center gap-2">
                                {loading ? <Loader2 className="animate-spin" /> : 'Send OTP'}
                            </button>
                            <button type="button" onClick={() => setShowOtp(false)} className="w-full text-sm text-gray-500 hover:text-gray-700 mt-2">← Back to Login</button>
                        </form>
                    )
                ) : (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email, Username, or Phone</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                                <input
                                    type="text"
                                    value={loginIdentifier}
                                    onChange={(e) => setLoginIdentifier(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    placeholder="Enter your credentials"
                                    required
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                                <input
                                    type="password"
                                    value={loginPassword}
                                    onChange={(e) => setLoginPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" disabled={loading} className="w-full bg-primary text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition flex justify-center items-center gap-2">
                            {loading ? <Loader2 className="animate-spin" /> : <>Login <ArrowRight size={18} /></>}
                        </button>

                        <div className="relative flex py-2 items-center">
                            <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                            <span className="flex-shrink-0 mx-4 text-gray-400 text-xs">OR</span>
                            <div className="flex-grow border-t border-gray-300 dark:border-gray-600"></div>
                        </div>

                        {/* Quick OTP Login Toggle */}
                        <button
                            type="button"
                            onClick={() => { setShowOtp(true); }}
                            className="w-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 py-2 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                        >
                            Login with OTP
                        </button>
                    </form>
                )
            ) : (
                <form onSubmit={handleSignup} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Username</label>
                            <input
                                type="text"
                                value={signupData.username}
                                onChange={(e) => setSignupData({ ...signupData, username: e.target.value })}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="johndoe"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone</label>
                            <input
                                type="tel"
                                value={signupData.phone_number}
                                onChange={(e) => setSignupData({ ...signupData, phone_number: e.target.value })}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="+1234567890"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-3 text-gray-400" size={20} />
                            <input
                                type="email"
                                value={signupData.email}
                                onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="you@university.edu"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 text-gray-400" size={20} />
                            <input
                                type="password"
                                value={signupData.password}
                                onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="Create a password"
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className="w-full bg-primary text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition flex justify-center items-center gap-2">
                        {loading ? <Loader2 className="animate-spin" /> : 'Create Account'}
                    </button>
                </form>
            )}
        </div>
    );
};

export default Auth;
