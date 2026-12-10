import { createBrowserRouter } from 'react-router-dom';
import Header from './components/Header';
import ProtectedRoute from './routes/ProtectedRoute';
import RootRedirect from './routes/RootRedirect';
import DashboardView from './views/DashboardView';
import SignInView from './views/SigninView';
import SignUpView from './views/SignUpView';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootRedirect />,
  },
  {
    path: '/sign-in',
    element: <SignInView />,
  },
  {
    path: '/sign-up',
    element: <SignUpView />,
  },

  {
    path: '/dashboard',
    element: (
      <ProtectedRoute>
        <div className="min-h-screen pt-20">
          <Header />
          <DashboardView />
        </div>
      </ProtectedRoute>
    ),
  },
]);
