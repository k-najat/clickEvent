import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar       from './components/Navbar';
import Home         from './pages/Home';
import Explore      from './pages/Explore';
import Checkout     from './pages/Checkout';
import Login        from './pages/Login';
import Register     from './pages/Register';
import EventDetails from './pages/EventDetails';
import Dashboard    from './pages/Dashboard';
import Profile      from './pages/Profile';
import WelcomeModal from './components/WelcomeModal';

const Spinner = () => (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}>
        <div style={{ width:36, height:36, border:'4px solid #1A73E8', borderTopColor:'transparent', borderRadius:'50%', animation:'spin 0.7s linear infinite' }} />
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
);

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <Spinner />;
    return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
    const { user, loading } = useAuth();
    if (loading) return <Spinner />;
    if (!user)               return <Navigate to="/login" replace />;
    if (user.role !== 'admin') return <Navigate to="/" replace />;
    return children;
};

function AppRoutes() {
    const { user } = useAuth();
    const [showModal, setShowModal] = useState(false);

    // Afficher le modal une seule fois après login/register
    useEffect(() => {
        if (user) {
            const key = `offer_shown_${user.id}`;
            if (!localStorage.getItem(key)) {
                setShowModal(true);
                localStorage.setItem(key, '1');
            }
        }
    }, [user]);

    return (
        <div style={{ minHeight:'100vh', background:'#F8FAFF' }}>
            <Navbar />

            <Routes>
                <Route path="/"             element={<Home />} />
                <Route path="/explore"      element={<Explore />} />
                <Route path="/login"        element={<Login />} />
                <Route path="/register"     element={<Register />} />
                <Route path="/events/:id"   element={<EventDetails />} />
                <Route path="/checkout/:id" element={<PrivateRoute><Checkout /></PrivateRoute>} />
                <Route path="/profile"      element={<PrivateRoute><Profile /></PrivateRoute>} />
                <Route path="/dashboard"    element={<AdminRoute><Dashboard /></AdminRoute>} />
                <Route path="*"             element={<Navigate to="/" replace />} />
            </Routes>

            {/* Modal offre — une seule fois après connexion */}
            {showModal && user && (
                <WelcomeModal
                    userName={user.nom?.split(' ')[0]}
                    onClose={() => setShowModal(false)}
                />
            )}
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <AppRoutes />
            </Router>
        </AuthProvider>
    );
}

export default App;
