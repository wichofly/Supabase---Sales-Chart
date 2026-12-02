import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

type ProtectedRouteProps = {
  children: ReactNode;
};

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { session } = useAuth();

  if (session === undefined) {
    return (
      <div role="status" className="text-center text-emerald-700">
        Loading...
      </div>
    );
  }

  return session ? <>{children}</> : <Navigate to="/sign-in" replace />;
};

export default ProtectedRoute;
