import { Navigate } from 'react-router-dom';
import Spinner from '@/components/Spinner/Spinner';
import { useAuth } from './AuthContext.jsx';

export default function ProtectedRoute({ children, allowedRoles }) {
    const { isLoggedIn, user, initializing } = useAuth();

    if (initializing) {
        return (
            <div
                style={{
                    display: 'grid',
                    placeItems: 'center',
                    minHeight: '100vh',
                }}
            >
                <Spinner size="lg" />
            </div>
        );
    }

    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <Navigate to="/home" replace />;
    }

    return children;
}