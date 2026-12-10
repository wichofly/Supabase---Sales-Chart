import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function Header() {
  const { signOutUser, session, users } = useAuth();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const currentUser = users.find((user) => user.id === session?.user.id);

  const accountType = {
    rep: 'Sales Rep',
    admin: 'Admin',
  };

  const displayAccountType = currentUser?.account_type
    ? accountType[currentUser.account_type as keyof typeof accountType]
    : '';

  async function handleSignOut() {
    setErrorMessage(null);
    setIsSigningOut(true);

    try {
      const { error } = await signOutUser();

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      await navigate('/sign-in', { replace: true });
    } catch (error) {
      console.error('Unexpected error during sign-out:', error);
      setErrorMessage('Failed to sign out. Please try again.');
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="fixed top-0 left-0 z-10 flex h-20 w-full items-center justify-between gap-3 bg-emerald-600 px-4 shadow-sm sm:px-6 lg:px-8">
      <h1 className="min-w-0 flex-1 text-2xl leading-tight font-bold text-white sm:text-xl">
        Sales Team Dashboard
      </h1>
      <div className="flex min-w-0 max-w-[50%] flex-col items-end gap-1">
        <button
          type="button"
          onClick={handleSignOut}
          disabled={isSigningOut}
          aria-busy={isSigningOut}
          aria-describedby={errorMessage ? 'signout-error' : undefined}
          className="min-h-10 shrink-0 cursor-pointer rounded-md border border-white/50 bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/90 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-60 sm:px-4"
        >
          {isSigningOut ? 'Signing out...' : 'Sign out'}
        </button>
        {currentUser?.name && (
          <p
            className="max-w-full truncate text-sm leading-5 text-white/90"
            // title={currentUser?.name}
          >
            Logged in as:{' '}
            <span className="font-medium">
              {currentUser?.name} ({displayAccountType})
            </span>
          </p>
        )}
      </div>

      {errorMessage && (
        <p
          id="signout-error"
          role="alert"
          className="absolute top-full right-4 left-4 mt-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:right-6 sm:left-auto sm:max-w-sm lg:right-8"
        >
          {errorMessage}
        </p>
      )}
    </header>
  );
}

export default Header;
