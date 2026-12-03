import { Navigate } from 'react-router-dom';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '../store/authStore';
import { Spinner } from '../components/ui';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuthStore(useShallow((s) => ({ user: s.user, loading: s.loading })));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-app">
        <Spinner size="xl" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
}
