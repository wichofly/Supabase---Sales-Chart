import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Form from '../components/Form';
import type { SalesMetric } from '../types/sales';
import { supabase } from '../utils/supabase';

function DashboardView() {
  const [metrics, setMetrics] = useState<SalesMetric[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function fetchMetrics() {
      try {
        const { data, error } = await supabase.from('sales_deals').select(
          `value.sum(),
           ...user_profiles!inner(name)
          `,
        );

        if (!isActive) {
          return;
        }

        if (error) {
          throw error;
        }

        console.log('Sales metrics:', data);
        setMetrics(data ?? []);
        setErrorMessage(null);
      } catch (error) {
        if (!isActive) {
          return;
        }

        console.error('Error fetching metrics:', error);
        setErrorMessage(
          'Could not load the latest sales data. Please refresh the page to try again.',
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    fetchMetrics();

    const channel = supabase
      .channel('deal-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sales_deals',
        },
        (payload) => {
          console.log('Change received!', payload);
          fetchMetrics();
        },
      )
      .subscribe();

    return () => {
      isActive = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-8">
      <section className="rounded-lg bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-xl font-semibold text-gray-800">
          Total Sales This Quarter ($)
        </h2>

        {isLoading && (
          <p
            role="status"
            className="mt-6 rounded-lg bg-emerald-50 p-4 text-emerald-800"
          >
            Loading sales data...
          </p>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
          >
            <p>{errorMessage}</p>
            {metrics.length > 0 && (
              <p className="mt-1 text-sm">Showing the last loaded totals.</p>
            )}
          </div>
        )}

        {!isLoading && !errorMessage && metrics.length === 0 && (
          <div
            role="status"
            className="mt-6 rounded-lg border border-dashed border-gray-300 p-6 text-center"
          >
            <p className="font-medium text-gray-800">No sales data available</p>
            <p className="mt-2 text-sm text-gray-600">
              There are no sales totals to display for this account yet.
            </p>
          </div>
        )}

        {metrics.length > 0 && (
          <>
            <p className="mt-2 text-sm text-gray-500">
              Employees: {metrics.length}
            </p>

            <div className="mt-6 h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics} accessibilityLayer>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis
                    width={80}
                    tickFormatter={(value) =>
                      `$${Number(value).toLocaleString()}`
                    }
                  />
                  <Tooltip
                    formatter={(value) => `$${Number(value).toLocaleString()}`}
                  />
                  <Bar
                    dataKey="sum"
                    name="Total sales"
                    fill="#059669"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={80}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        )}
      </section>

      <Form />
    </main>
  );
}

export default DashboardView;
