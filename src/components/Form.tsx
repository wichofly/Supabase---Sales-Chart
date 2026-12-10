import { useActionState } from 'react';
import { useAuth } from '../context/useAuth';
import { supabase } from '../utils/supabase';

const maxDealValue = 2_147_483_647;

function Form() {
  const { session, users } = useAuth();
  const currentUser = users.find((user) => user.id === session?.user.id);
  const isAdmin = currentUser?.account_type === 'admin';
  const isRep = currentUser?.account_type === 'rep';
  const canAddDeal = isAdmin || isRep;
  const recipientLabel = isRep
    ? `${currentUser.name || 'Sales rep'} (you)`
    : 'Sales profile required';

  const [errorMessage, submitAction, isPending] = useActionState(
    handleAddDeal,
    null,
  );

  async function handleAddDeal(
    _previousError: string | null,
    formData: FormData,
  ): Promise<string | null> {
    if (!canAddDeal) {
      return 'A sales profile is required to add a deal.';
    }

    const recipient = isAdmin
      ? users.find((user) => user.id === formData.get('userId'))
      : currentUser;

    if (!recipient) {
      return 'Please select a user.';
    }

    const amount = formData.get('value');
    if (typeof amount !== 'string' || amount.trim() === '') {
      return 'Please enter a sales amount.';
    }

    const value = Number(amount);

    if (!Number.isInteger(value) || value < 1 || value > maxDealValue) {
      return 'Enter a whole dollar amount from $1 to $2,147,483,647.';
    }

    try {
      const { error: insertError } = await supabase
        .from('sales_deals')
        .insert({ user_id: recipient.id, value });

      if (insertError) {
        throw insertError;
      }

      return null;
    } catch (error) {
      console.error('Error adding deal:', error);
      return 'Failed to add deal. Please try again.';
    }
  }

  return (
    <section className="rounded-lg bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-xl font-semibold text-gray-800">Add a new deal</h2>

      <form
        action={submitAction}
        aria-label="Add new sales deal"
        aria-describedby={errorMessage ? 'deal-error' : undefined}
        className="mt-4 grid gap-4 sm:grid-cols-3 sm:items-end"
      >
        <div>
          <label
            htmlFor="deal-name"
            className="block text-sm font-medium text-gray-700"
          >
            Add deal for
          </label>
          {isAdmin ? (
            <select
              id="deal-name"
              name="userId"
              defaultValue=""
              className="mt-2 w-full rounded border border-gray-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              required
              disabled={isPending}
            >
              <option value="" disabled>
                Select a user
              </option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name || 'Unnamed user'}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="deal-name"
              type="text"
              value={recipientLabel}
              readOnly
              className="mt-2 w-full rounded border border-gray-300 bg-gray-50 px-3 py-2 text-gray-700"
            />
          )}
        </div>

        <div>
          <label
            htmlFor="deal-value"
            className="block text-sm font-medium text-gray-700"
          >
            Amount ($)
          </label>
          <input
            id="deal-value"
            type="number"
            name="value"
            className="mt-2 w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            placeholder="250"
            min="1"
            max={maxDealValue}
            step="1"
            required
            disabled={isPending || !canAddDeal}
          />
        </div>

        <button
          type="submit"
          className="cursor-pointer rounded bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isPending || !canAddDeal}
        >
          {isPending ? 'Adding...' : 'Add Deal'}
        </button>

        {errorMessage && (
          <p
            id="deal-error"
            role="alert"
            className="text-sm text-red-600 sm:col-span-3"
          >
            {errorMessage}
          </p>
        )}
      </form>
    </section>
  );
}

export default Form;
