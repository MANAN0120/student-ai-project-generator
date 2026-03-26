import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, PlusCircle, Sun, Moon, User } from 'lucide-react';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const isGeneratePage = location.pathname === '/generate';
    const token = localStorage.getItem('token');
    const [darkMode, setDarkMode] = useState(
        localStorage.getItem('theme') === 'dark' ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
    );

    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        }
    }, [darkMode]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    return (
        <nav className={`transition-all duration-300 ${isGeneratePage
            ? 'bg-white/5 backdrop-blur-md border-b border-white/10 text-white'
            : 'bg-white dark:bg-gray-900 shadow-sm border-b border-gray-100 dark:border-gray-800 transition-colors duration-200'
            }`}>
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold text-primary flex items-center gap-2">
                    <span>🚀</span> StudentProjectAI
                </Link>

                <div className="flex items-center gap-6">
                    <button
                        onClick={() => setDarkMode(!darkMode)}
                        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
                        title="Toggle Theme"
                    >
                        {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    {token ? (
                        <>
                            <Link to="/generate" className={`flex items-center gap-2 font-medium transition-colors ${isGeneratePage ? 'text-indigo-300 hover:text-white' : 'text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary'}`}>
                                <PlusCircle size={20} /> New Project
                            </Link>
                            <Link to="/dashboard" className={`flex items-center gap-2 font-medium transition-colors ${isGeneratePage ? 'text-gray-300 hover:text-white' : 'text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary'}`}>
                                <LayoutDashboard size={20} /> Dashboard
                            </Link>
                            <Link to="/profile" className={`flex items-center gap-2 font-medium transition-colors ${isGeneratePage ? 'text-gray-300 hover:text-white' : 'text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary'}`}>
                                <User size={20} /> Profile
                            </Link>
                            <button
                                onClick={handleLogout}
                                className={`flex items-center gap-2 font-medium transition-colors ${isGeneratePage ? 'text-gray-400 hover:text-red-400' : 'text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400'}`}
                            >
                                <LogOut size={20} /> Logout
                            </button>
                        </>
                    ) : (
                        <Link
                            to="/auth"
                            className="bg-primary text-white px-6 py-2 rounded-full font-medium hover:bg-indigo-700 transition shadow-lg shadow-indigo-500/30"
                        >
                            Login
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
