import { useActionState, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

const roleOptions = [
  { value: 'admin', label: 'Admin' },
  { value: 'rep', label: 'Sales Rep' },
];

const SignUpView = () => {
  const { session, signUpUser } = useAuth();
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, submitAction, isPending] = useActionState(
    handleSignUp,
    null,
  );

  async function handleSignUp(
    _previousError: string | null,
    formData: FormData,
  ): Promise<string | null> {
    setSuccessMessage(null);

    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');
    const accountType = formData.get('account-type');

    if (typeof name !== 'string' || name.trim() === '') {
      return 'Please enter the name.';
    }

    if (typeof email !== 'string' || email.trim() === '') {
      return 'Please enter the email.';
    }

    if (typeof password !== 'string' || password.trim() === '') {
      return 'Please enter the password.';
    }

    if (accountType !== 'admin' && accountType !== 'rep') {
      return 'Please select a valid account type.';
    }

    try {
      const { data, error: signUpError } = await signUpUser(
        name.trim(),
        email.trim(),
        password,
        accountType,
      );

      if (signUpError) {
        console.error('Supabase sign-up error:', signUpError);
        return signUpError.message;
      }

      if (!data.session) {
        setSuccessMessage(
          'Check your email to confirm your account, then sign in.',
        );
        return null;
      }

      console.log('Supabase sign-up success. User:', data.user);

      await navigate('/dashboard', { replace: true });
      return null;
    } catch (error) {
      console.error('Unexpected error during sign-up:', error);
      return 'Failed to sign up. Please try again.';
    }
  }

  if (session === undefined) {
    return (
      <main className="min-h-dvh bg-gray-50 px-4 py-10 sm:px-6 sm:py-16">
        <p role="status" className="text-center text-base text-gray-600">
          Loading...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-gray-50 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-semibold tracking-tight text-emerald-700 sm:text-4xl">
            Welcome to the Sales Lab
          </h1>
          <p className="mt-3 text-base leading-6 text-gray-600">
            Sign up to your sales dashboard.
          </p>
        </header>

        <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
          <form
            action={submitAction}
            aria-labelledby="signup-title"
            aria-describedby={errorMessage ? 'signup-error' : undefined}
            aria-busy={isPending}
            className="space-y-6"
          >
            <div className="space-y-2">
              <h2
                id="signup-title"
                className="text-2xl font-semibold text-gray-900"
              >
                Sign up
              </h2>
              <p className="text-sm leading-6 text-gray-600">
                If you have an account, go back to{' '}
                <Link
                  to="/sign-in"
                  className="rounded-sm font-semibold text-emerald-700 underline underline-offset-4 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-600"
                >
                  Sign In
                </Link>
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="name"
                className="block text-sm font-medium text-gray-700"
              >
                Name
              </label>
              <input
                type="text"
                name="name"
                id="name"
                autoComplete="name"
                placeholder="Enter your name"
                className="min-h-12 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-3 text-base text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:bg-gray-100"
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email
              </label>
              <input
                type="email"
                name="email"
                id="email"
                autoComplete="email"
                placeholder="employee@aps.com"
                className="min-h-12 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-3 text-base text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:bg-gray-100"
                disabled={isPending}
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <input
                type="password"
                name="password"
                id="password"
                autoComplete="new-password"
                placeholder="Enter your password"
                className="min-h-12 w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-3 text-base text-gray-900 shadow-sm outline-none placeholder:text-gray-400 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:bg-gray-100"
                disabled={isPending}
              />
            </div>

            <fieldset
              className="min-w-0 disabled:opacity-60"
              disabled={isPending}
            >
              <legend className="mb-3 text-sm font-medium text-gray-700">
                Select your role
              </legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {roleOptions.map(({ value, label }) => (
                  <label
                    key={value}
                    className="flex min-h-12 items-center gap-3 rounded-lg border border-gray-300 p-3 text-sm text-gray-800 shadow-sm has-checked:border-emerald-600 has-checked:bg-emerald-50 focus-within:ring-2 focus-within:ring-emerald-600/30"
                  >
                    <input
                      type="radio"
                      name="account-type"
                      value={value}
                      required
                      className="size-4 accent-emerald-600 cursor-pointer"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={isPending}
              className="min-h-12 w-full cursor-pointer rounded-lg bg-emerald-600 px-4 py-3 text-base font-semibold text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? 'Signing up...' : 'Sign up'}
            </button>

            {successMessage && (
              <p
                role="status"
                className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm leading-6 text-emerald-800"
              >
                {successMessage}
              </p>
            )}

            {errorMessage && (
              <div
                id="signup-error"
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm leading-6 wrap-break-word text-red-700"
              >
                {errorMessage}
              </div>
            )}
          </form>
        </section>
      </div>
    </main>
  );
};

export default SignUpView;
