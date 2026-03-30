import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { CreditCard, CheckCircle, XCircle, Clock } from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils/format';

export const Billing = () => {
  const queryClient = useQueryClient();

  const { data: plans } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: () => api.get('/billing/plans'),
  });

  const { data: subscription } = useQuery({
    queryKey: ['current-subscription'],
    queryFn: () => api.get('/billing/subscription'),
    retry: false,
  });

  const { data: payments } = useQuery({
    queryKey: ['payment-history'],
    queryFn: () => api.get('/billing/payments'),
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.post('/billing/subscription/cancel'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-subscription'] });
    },
  });

  const subscriptionPlans = (plans as any)?.plans || [];
  const paymentHistory = (payments as any)?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Billing & Subscription</h1>
        <p className="text-gray-600 mt-2">Manage your subscription and payment methods</p>
      </div>

      {/* Current Subscription */}
      {subscription && (
        <Card title="Current Subscription">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold">{(subscription as any).plan?.name || 'Professional'}</p>
              <p className="text-sm text-gray-600 mt-1">
                Renews on {formatDate((subscription as any).currentPeriodEnd)}
              </p>
            </div>
            <Button
              variant="danger"
              onClick={() => cancelMutation.mutate()}
              isLoading={cancelMutation.isPending}
            >
              Cancel Subscription
            </Button>
          </div>
        </Card>
      )}

      {/* Subscription Plans */}
      <Card title="Available Plans">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {subscriptionPlans.map((plan: any) => (
            <div
              key={plan.id}
              className="border rounded-lg p-4 hover:border-primary-500 transition-colors"
            >
              <h3 className="font-semibold text-lg">{plan.name}</h3>
              <p className="text-2xl font-bold mt-2">{formatCurrency(plan.price)}</p>
              <p className="text-sm text-gray-600 mb-4">per {plan.billingPeriod}</p>
              <ul className="space-y-2 mb-4">
                {plan.features.map((feature: string, idx: number) => (
                  <li key={idx} className="text-sm flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full" variant="outline">
                {subscription ? 'Change Plan' : 'Subscribe'}
              </Button>
            </div>
          ))}
        </div>
      </Card>

      {/* Payment History */}
      <Card title="Payment History">
        {paymentHistory.length > 0 ? (
          <div className="space-y-4">
            {paymentHistory.map((payment: any) => (
              <div key={payment.id} className="flex items-center justify-between border-b pb-4">
                <div>
                  <p className="font-semibold">{formatCurrency(payment.amount)}</p>
                  <p className="text-sm text-gray-600">{formatDate(payment.createdAt)}</p>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${
                  payment.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                  payment.status === 'FAILED' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {payment.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No payment history</p>
        )}
      </Card>
    </div>
  );
};
