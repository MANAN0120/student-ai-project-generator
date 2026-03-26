import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Landing from './pages/Landing';
import Auth from './pages/Auth';
import Generator from './pages/Generator';
import Result from './pages/Result';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';

const PrivateRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    return token ? children : <Navigate to="/auth" />;
};

function AppInner() {
    const location = useLocation();
    const isGeneratePage = location.pathname === '/generate';

    return (
        <div className={isGeneratePage ? '' : 'min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200'}>
            <Navbar />
            <main className={isGeneratePage ? '' : 'container mx-auto px-4 py-8'}>
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/auth" element={<Auth />} />
                    <Route
                        path="/generate"
                        element={
                            <PrivateRoute>
                                <Generator />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/project/:id"
                        element={
                            <PrivateRoute>
                                <Result />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/dashboard"
                        element={
                            <PrivateRoute>
                                <Dashboard />
                            </PrivateRoute>
                        }
                    />
                    <Route
                        path="/profile"
                        element={
                            <PrivateRoute>
                                <Profile />
                            </PrivateRoute>
                        }
                    />
                </Routes>
            </main>
        </div>
    );
}

function App() {
    return (
        <Router>
            <AppInner />
        </Router>
    );
}

export default App;
