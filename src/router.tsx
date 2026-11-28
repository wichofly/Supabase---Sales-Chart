import { createBrowserRouter } from 'react-router-dom';
import Header from './components/Header';
import Dashboard from './routes/Dashboard';
import SignInView from './views/SignInView';
import SignUpView from './views/SignUpView';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <SignInView />,
  },
  {
    path: '/sign-up',
    element: <SignUpView />,
  },

  {
    path: '/dashboard',
    element: (
      <div className="min-h-screen pt-16">
        <Header />
        <Dashboard />
      </div>
    ),
  },
]);
