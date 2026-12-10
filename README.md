# Sales Team Dashboard

A small learning project for tracking team sales. Sign in to view the sales dashboard and record deals. Supabase stores the deals and calculates totals for the bar chart.

For example, if Alex has two deals worth $100 and $200, Alex's bar shows $300.

## Why I'm building this project

I'm working on this project to learn how to use Supabase for email and password authentication, reading and inserting data, understanding permissions, and listening for changes.

At the same time, I'm practicing React and Tailwind CSS to reinforce my knowledge of components, state, effects, forms, and responsive styling. I'm keeping the code and design simple so I can understand each part as I build it.

## What is Supabase?

Supabase is a backend platform built around PostgreSQL, a database that stores information in tables. It provides tools for working with data, managing user sign-in, storing files, and listening for live updates. [Supabase documentation](https://supabase.com/docs).

In this project, Supabase manages user sessions, stores profiles and sales deals, calculates totals, and sends change notifications so the dashboard can refresh the chart.

## What you can do

- Sign up with your name, email, and password. If email confirmation is enabled, follow the link Supabase sends to your inbox.
- Sign in to view the dashboard. The header shows your profile name and account type and includes a sign-out button.
- Add a deal for yourself as a sales rep or select a user as an admin. Deal amounts must be whole dollars from $1 to $2,147,483,647.
- Compare sales totals in a bar chart and hover over a bar to see its dollar amount.
- See loading, empty, and error messages when the dashboard fetches sales data.
- Get updated totals when Supabase sends a database change notification.
- Use the dashboard on smaller screens, with the form fields stacked vertically.

The green header stays at the top of the page. The chart and form use simple Tailwind classes for spacing, colors, borders, and rounded corners.

## How it works

1. `AuthContextProvider` listens for Supabase Auth events and shares the current session with the app.
2. The `/` route sends signed-in users to `/dashboard` and signed-out users to `/sign-in`. Opening `/dashboard` directly also requires a session. `/sign-up` handles registration.
3. After sign-in, the app loads the profiles available to the current user from `user_profiles`. The header and deal form use the signed-in user's profile to display their name and determine which deal controls to show.
4. The dashboard joins `sales_deals` to `user_profiles`, sums deal values by profile name, and uses the name and total as the chart label and bar height.
5. When you submit the form, it validates the recipient and amount and writes the recipient's `user_id` and the deal `value` to `sales_deals`.
6. With Realtime configured, changes to `sales_deals` prompt the dashboard to fetch the totals again.

The form currently uses React's `useActionState`. It manages the returned error message and the pending state. While saving, the controls are disabled and the button says "Adding...". The dashboard removes its Realtime subscription when it leaves the page.

## Built with

| Tool         | What it does here                                                  |
| ------------ | ------------------------------------------------------------------ |
| React        | Builds the pages and updates them when data changes.               |
| React Router | Handles navigation and session-based redirects.                    |
| TypeScript   | Checks the shapes of values used in the code.                      |
| Tailwind CSS | Styles the header, cards, forms, and responsive layout.            |
| Supabase     | Manages users, stores profiles and deals, and sends change events. |
| Recharts     | Draws the bar chart.                                               |
| Vite         | Runs the local development server and builds the app.              |

## Run the project locally

You need Node.js 22.12 or newer, npm, and a Supabase project configured as described below.

Install the dependencies from the project folder.

```bash
npm install
```

Create a file named `.env.local` in the project folder and add your Supabase connection details.

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_KEY=your-publishable-key
```

Use your project's publishable key. Vite exposes `VITE_` variables to the browser, and this repository ignores `.env.local` through its `*.local` rule. [Vite environment variable guide](https://vite.dev/guide/env-and-mode).

Start the app.

```bash
npm run dev
```

Open the local address printed in the terminal, usually `http://localhost:5173`. Follow the sign-up link or sign in with an existing user. Restart the development server after changing the environment file.

## Supabase setup

### Authentication and profiles

Enable the Email provider and allow new sign-ups in Supabase Auth. If email confirmation is enabled, set the Auth Site URL to the address where the app is running so the confirmation link returns there. [Password-based Auth](https://supabase.com/docs/guides/auth/passwords) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).

Create a `public.user_profiles` table with the following columns.

| Column         | Expected value                                                     |
| -------------- | ------------------------------------------------------------------ |
| `id`           | UUID primary key that references `auth.users.id`.                  |
| `name`         | The user's display name as text.                                   |
| `account_type` | Text set to `rep` for a sales rep or `admin` for an administrator. |

Each user needs a matching profile to record deals. For a local test, copy the user's UUID from Authentication → Users and create a row in `user_profiles` with that ID, a name, and an account type. To automate this, create a database trigger that copies the name from the sign-up metadata into the profile and assigns new users the `rep` account type. Manage `admin` assignments in Supabase. [Supabase user management guide](https://supabase.com/docs/guides/auth/managing-user-data).

### Sales deals and permissions

Create or update `public.sales_deals` with the following columns.

| Column    | Expected value                                              |
| --------- | ----------------------------------------------------------- |
| `user_id` | UUID foreign key that references `public.user_profiles.id`. |
| `value`   | Whole-dollar amount as a PostgreSQL `integer`.              |

If you're upgrading an older database, fill in `user_id` on existing deals using the corresponding profiles. If the old `name` column is required, update its constraint so inserts that supply `user_id` and `value` can succeed. Replace any public read or insert policies from the older setup with policies for signed-in users. The chart shows an empty state until there are deals the signed-in user can read.

Grant `authenticated` users `SELECT` on both tables and `INSERT` on `sales_deals`. Enable Row Level Security (RLS) on both tables. Use `SELECT` policies to control which profiles and totals each signed-in user can see. Admins need read access to the profiles they can select in the form. Use an `INSERT` policy that checks `auth.uid()` and the caller's account type so sales reps can add deals only under their own `user_id` and admins can add them for permitted profiles. Keep account type changes restricted to trusted administrators. [Supabase guide to securing the Data API](https://supabase.com/docs/guides/api/securing-your-api).

### Chart totals and live updates

Enable aggregate requests by running this in the Supabase SQL Editor.

```sql
ALTER ROLE authenticator SET pgrst.db_aggregates_enabled = 'true';
NOTIFY pgrst, 'reload config';
```

For automatic updates, enable `sales_deals` in the `supabase_realtime` publication in your project's Publications settings. [Supabase aggregate functions](https://supabase.com/blog/postgrest-aggregate-functions) · [Supabase Postgres Changes setup](https://supabase.com/docs/guides/realtime/postgres-changes).

To check the setup, sign in as a sales rep and save a deal for yourself. Then sign in as an admin and save a deal for a different profile. Confirm that saves appear in the chart and that signing out sends you back to `/sign-in`.

## Main files

| File                                                | Responsibility                                                |
| --------------------------------------------------- | ------------------------------------------------------------- |
| [router.tsx](src/router.tsx)                        | Defines the sign-in, sign-up, and dashboard routes.           |
| [AuthContext.tsx](src/context/AuthContext.tsx)      | Tracks the session, handles auth actions, and loads profiles. |
| [RootRedirect.tsx](src/routes/RootRedirect.tsx)     | Sends users to sign-in or the dashboard based on the session. |
| [ProtectedRoute.tsx](src/routes/ProtectedRoute.tsx) | Requires a session before rendering the dashboard.            |
| [SigninView.tsx](src/views/SigninView.tsx)          | Signs in existing users.                                      |
| [SignUpView.tsx](src/views/SignUpView.tsx)          | Registers users and prompts for email confirmation.           |
| [DashboardView.tsx](src/views/DashboardView.tsx)    | Fetches totals, listens for changes, and renders the chart.   |
| [Header.tsx](src/components/Header.tsx)             | Displays the current profile and sign-out button.             |
| [Form.tsx](src/components/Form.tsx)                 | Handles role-based deal entry, validation, and save errors.   |
| [supabase.ts](src/utils/supabase.ts)                | Creates the Supabase client from environment variables.       |

## Useful commands

| Command           | Purpose                                                     |
| ----------------- | ----------------------------------------------------------- |
| `npm run dev`     | Start the development server.                               |
| `npm run build`   | Check TypeScript and create the production files in `dist`. |
| `npm run preview` | Preview the production build locally after building.        |
| `npm run lint`    | Check the code with ESLint.                                 |

## Things to know

- The chart title is "Total Sales This Quarter". The current query totals all deals visible to the signed-in user across all dates.
- Profiles with the same display name appear as one total because the query groups by name.
- If the form says "Sales profile required", check that `user_profiles` has a readable row matching your Auth user ID with the `rep` or `admin` account type.
- A "permission denied" error means the database grants or RLS policies need checking. Reading and inserting require separate permissions.
- If saving works but the chart does not update automatically, check the Realtime setup. Refreshing the page fetches the latest totals again.
- Fetch errors are logged in the browser console. Save errors also appear below the form.
