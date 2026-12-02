import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const RootRedirect = () => {
  const { session } = useAuth();

  if (session === undefined)
    return (
      <div role="status" className="text-emerald-700 text-center">
        Loading...
      </div>
    );

  return <Navigate to={session ? '/dashboard' : '/sign-in'} replace />;
};

export default RootRedirect;
