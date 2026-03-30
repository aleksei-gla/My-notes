import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/services/api';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { CreditCard, CheckCircle, XCircle, Clock, Key, AlertCircle } from 'lucide-react';
import { formatCurrency, formatDate } from '@/utils/format';
import { AccountType } from '@/types';
import { useState } from 'react';

export const Billing = () => {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [licenseKey, setLicenseKey] = useState('');

  const isCompanyAccount = user?.accountType !== AccountType.INDIVIDUAL;

  const { data: plans } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: () => api.get('/billing/plans'),
  });

  const { data: subscription } = useQuery({
    queryKey: ['current-subscription'],
    queryFn: () => api.get('/billing/subscription'),
    retry: false,
  });

  const { data: licenseKeys } = useQuery({
    queryKey: ['license-keys'],
    queryFn: () => api.get('/billing/license-keys'),
    enabled: isCompanyAccount,
  });

  const { data: payments } = useQuery({
    queryKey: ['payment-history'],
    queryFn: () => api.get('/billing/payments'),
  });

  const validateLicenseMutation = useMutation({
    mutationFn: (key: string) => api.post('/billing/license-keys/validate', { key }),
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.post('/billing/subscription/cancel'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['current-subscription'] });
    },
  });

  const handleValidateLicense = () => {
    if (!licenseKey.trim()) return;
    validateLicenseMutation.mutate(licenseKey);
  };

  // Pricing based on account type
  const getPricing = () => {
    if (user?.accountType === AccountType.MECHANIC) {
      return {
        weekly: 19,
        monthly: 59,
        yearly: 599,
      };
    }
    if (user?.accountType === AccountType.PARTS_SHOP || user?.accountType === AccountType.WRECKER) {
      return {
        weekly: 29,
        monthly: 99,
        yearly: 959,
      };
    }
    return null;
  };

  const pricing = getPricing();
  const subscriptionPlans = (plans as any)?.plans || [];
  const paymentHistory = (payments as any)?.data || [];
  const keys = (licenseKeys as any) || [];

  if (!isCompanyAccount) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <div className="text-center py-12">
            <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Billing Not Available</h2>
            <p className="text-gray-600 mb-6">
              Billing and subscriptions are only available for company accounts.
            </p>
            <Button onClick={() => window.history.back()}>Go Back</Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Billing & Subscription</h1>
        <p className="text-gray-600 mt-2">Manage your subscription and license keys</p>
      </div>

      {/* License Key Activation */}
      <Card title="Activate License Key">
        <div className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Enter license key (e.g., ZP-XXXX-XXXX-XXXX)"
              value={licenseKey}
              onChange={(e) => setLicenseKey(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleValidateLicense} isLoading={validateLicenseMutation.isPending}>
              Validate & Activate
            </Button>
          </div>

          {validateLicenseMutation.data && (
            <div className={`p-4 rounded-lg ${
              (validateLicenseMutation.data as any).valid
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}>
              {(validateLicenseMutation.data as any).valid ? (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="text-green-800">License key is valid and activated!</p>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <p className="text-red-800">
                    {(validateLicenseMutation.data as any).reason || 'Invalid license key'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* Current Subscription */}
      {subscription && (
        <Card title="Current Subscription">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-semibold">{(subscription as any).plan?.name || 'Professional'}</p>
              <p className="text-sm text-gray-600 mt-1">
                Status: <span className="capitalize">{(subscription as any).status}</span>
              </p>
              <p className="text-sm text-gray-600">
                Renews on: {formatDate((subscription as any).currentPeriodEnd)}
              </p>
            </div>
            <Button
              variant="danger"
              onClick={() => {
                if (confirm('Are you sure you want to cancel your subscription?')) {
                  cancelMutation.mutate();
                }
              }}
              isLoading={cancelMutation.isPending}
            >
              Cancel Subscription
            </Button>
          </div>
        </Card>
      )}

      {/* Subscription Plans */}
      <Card title="Available Plans">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pricing && (
            <>
              <div className="border rounded-lg p-6 hover:border-primary-500 transition-colors">
                <h3 className="font-semibold text-lg mb-2">Weekly</h3>
                <p className="text-3xl font-bold mb-1">{formatCurrency(pricing.weekly)}</p>
                <p className="text-sm text-gray-600 mb-4">per week</p>
                <ul className="space-y-2 mb-4 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Unlimited enquiries
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Full access
                  </li>
                </ul>
                <Button className="w-full" variant="outline">
                  Subscribe Weekly
                </Button>
              </div>

              <div className="border-2 border-primary-500 rounded-lg p-6 bg-primary-50">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-lg">Monthly</h3>
                  <span className="text-xs bg-primary-600 text-white px-2 py-1 rounded">Popular</span>
                </div>
                <p className="text-3xl font-bold mb-1">{formatCurrency(pricing.monthly)}</p>
                <p className="text-sm text-gray-600 mb-4">per month</p>
                <ul className="space-y-2 mb-4 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Unlimited enquiries
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Full access
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Best value
                  </li>
                </ul>
                <Button className="w-full">
                  Subscribe Monthly
                </Button>
              </div>

              <div className="border rounded-lg p-6 hover:border-primary-500 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-lg">Yearly</h3>
                  <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">Save</span>
                </div>
                <p className="text-3xl font-bold mb-1">{formatCurrency(pricing.yearly)}</p>
                <p className="text-sm text-gray-600 mb-1">per year</p>
                <p className="text-xs text-green-600 mb-4">
                  Save {formatCurrency((pricing.monthly * 12) - pricing.yearly)} per year
                </p>
                <ul className="space-y-2 mb-4 text-sm">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Unlimited enquiries
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Full access
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Best savings
                  </li>
                </ul>
                <Button className="w-full" variant="outline">
                  Subscribe Yearly
                </Button>
              </div>
            </>
          )}
        </div>
      </Card>

      {/* License Keys */}
      {keys.length > 0 && (
        <Card title="Your License Keys">
          <div className="space-y-3">
            {keys.map((key: any) => (
              <div key={key.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Key className="w-5 h-5 text-primary-600" />
                  <div>
                    <p className="font-mono font-semibold">{key.key}</p>
                    <p className="text-sm text-gray-600">
                      {key.expiresAt ? `Expires: ${formatDate(key.expiresAt)}` : 'No expiration'}
                    </p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded text-xs ${
                  key.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                }`}>
                  {key.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Payment History */}
      <Card title="Payment History">
        {paymentHistory.length > 0 ? (
          <div className="space-y-4">
            {paymentHistory.map((payment: any) => (
              <div key={payment.id} className="flex items-center justify-between border-b pb-4">
                <div>
                  <p className="font-semibold">{formatCurrency(payment.amount)}</p>
                  <p className="text-sm text-gray-600">{formatDate(payment.createdAt)}</p>
                  {payment.description && (
                    <p className="text-sm text-gray-500 mt-1">{payment.description}</p>
                  )}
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
