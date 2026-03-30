import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { api } from '@/services/api';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Package, FileText, MessageSquare, DollarSign, TrendingUp, Clock, User, Building2, CreditCard, AlertCircle } from 'lucide-react';
import { formatCurrency, formatRelativeTime } from '@/utils/format';
import { Link } from 'react-router-dom';
import { AccountType } from '@/types';

export const Dashboard = () => {
  const { user } = useAuthStore();

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get('/parts/requests?limit=5'),
  });

  const { data: subscription } = useQuery({
    queryKey: ['current-subscription'],
    queryFn: () => api.get('/billing/subscription'),
    retry: false,
  });

  const { data: usage } = useQuery({
    queryKey: ['usage-stats'],
    queryFn: () => api.get('/billing/usage'),
    retry: false,
  });

  const recentRequests = stats?.data || [];
  const isCompanyAccount = user?.accountType !== AccountType.INDIVIDUAL;
  const isPersonalAccount = user?.accountType === AccountType.INDIVIDUAL;

  // Usage limits based on account type
  const getUsageLimits = () => {
    if (isPersonalAccount) {
      return { limit: 3, period: 'month', used: usage?.used || 0 };
    }
    if (user?.accountType === AccountType.MECHANIC) {
      return subscription 
        ? { limit: 'Unlimited', period: 'month', used: usage?.used || 0 }
        : { limit: 3, period: 'month', used: usage?.used || 0 };
    }
    return { limit: 'Unlimited', period: 'month', used: usage?.used || 0 };
  };

  const usageInfo = getUsageLimits();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">
          {isCompanyAccount ? 'Company Dashboard' : 'Personal Dashboard'}
        </h1>
        <p className="text-gray-600 mt-2">
          Welcome back! Here's what's happening with your account.
        </p>
      </div>

      {/* Usage Limit Alert */}
      {isPersonalAccount && usageInfo.used >= usageInfo.limit && (
        <Card className="bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-yellow-900">Monthly Limit Reached</h3>
              <p className="text-sm text-yellow-800 mt-1">
                You've used all {usageInfo.limit} enquiries this month. Upgrade to a company account for more.
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Requests</p>
              <p className="text-2xl font-bold mt-1">{recentRequests.filter((r: any) => r.status === 'ACTIVE').length}</p>
            </div>
            <Package className="w-10 h-10 text-primary-600" />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Responses Received</p>
              <p className="text-2xl font-bold mt-1">
                {recentRequests.reduce((sum: number, r: any) => sum + (r.supplierResponses?.length || 0), 0)}
              </p>
            </div>
            <FileText className="w-10 h-10 text-green-600" />
          </div>
        </Card>

        {isCompanyAccount && (
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Unread Messages</p>
                <p className="text-2xl font-bold mt-1">5</p>
              </div>
              <MessageSquare className="w-10 h-10 text-blue-600" />
            </div>
          </Card>
        )}

        {isCompanyAccount && (
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Subscription Status</p>
                <p className="text-lg font-bold mt-1">
                  {subscription ? 'Active' : 'Free'}
                </p>
              </div>
              <CreditCard className="w-10 h-10 text-purple-600" />
            </div>
          </Card>
        )}

        {isPersonalAccount && (
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Monthly Usage</p>
                <p className="text-2xl font-bold mt-1">
                  {usageInfo.used} / {usageInfo.limit}
                </p>
              </div>
              <TrendingUp className="w-10 h-10 text-orange-600" />
            </div>
          </Card>
        )}
      </div>

      {/* Account Type Specific Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <Card title="Recent Parts Requests">
          <div className="space-y-4">
            {recentRequests.length > 0 ? (
              recentRequests.map((request: any) => (
                <div key={request.id} className="border-b pb-4 last:border-0">
                  <Link to={`/parts-requests/${request.id}`}>
                    <h4 className="font-semibold text-primary-600 hover:underline">
                      {request.title}
                    </h4>
                  </Link>
                  <p className="text-sm text-gray-600 mt-1">
                    {request.requestedParts?.length || 0} parts requested
                  </p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(request.createdAt)}
                    </span>
                    <span className={`px-2 py-1 rounded ${
                      request.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {request.status}
                    </span>
                    {request.supplierResponses?.length > 0 && (
                      <span className="text-primary-600">
                        {request.supplierResponses.length} response(s)
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No recent requests</p>
            )}
          </div>
        </Card>

        {/* Quick Actions */}
        <Card title="Quick Actions">
          <div className="space-y-3">
            <Link to="/parts-requests/new">
              <div className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-primary-600" />
                  <span className="font-medium">Create New Parts Enquiry</span>
                </div>
              </div>
            </Link>

            {isCompanyAccount && (
              <>
                <Link to="/supplier-responses">
                  <div className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-green-600" />
                      <span className="font-medium">View Supplier Responses</span>
                    </div>
                  </div>
                </Link>

                <Link to="/chat">
                  <div className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <MessageSquare className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">Open Chat</span>
                    </div>
                  </div>
                </Link>

                <Link to="/billing">
                  <div className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="flex items-center gap-3">
                      <CreditCard className="w-5 h-5 text-purple-600" />
                      <span className="font-medium">Manage Billing</span>
                    </div>
                  </div>
                </Link>
              </>
            )}

            <Link to="/profile">
              <div className="p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  {isCompanyAccount ? (
                    <Building2 className="w-5 h-5 text-gray-600" />
                  ) : (
                    <User className="w-5 h-5 text-gray-600" />
                  )}
                  <span className="font-medium">View Profile</span>
                </div>
              </div>
            </Link>
          </div>
        </Card>
      </div>

      {/* Company Account - Billing Info */}
      {isCompanyAccount && subscription && (
        <Card title="Subscription Information">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-gray-600">Plan</p>
              <p className="font-semibold">{(subscription as any).plan?.name || 'Professional'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status</p>
              <p className="font-semibold capitalize">{(subscription as any).status}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Renews</p>
              <p className="font-semibold">
                {new Date((subscription as any).currentPeriodEnd).toLocaleDateString()}
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Personal Account - Usage Info */}
      {isPersonalAccount && (
        <Card title="Monthly Usage">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Enquiries Used</span>
                <span className="text-sm text-gray-600">
                  {usageInfo.used} / {usageInfo.limit}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    usageInfo.used >= usageInfo.limit ? 'bg-red-500' : 'bg-primary-600'
                  }`}
                  style={{ width: `${Math.min((usageInfo.used / Number(usageInfo.limit)) * 100, 100)}%` }}
                />
              </div>
            </div>
            {usageInfo.used >= usageInfo.limit && (
              <p className="text-sm text-gray-600">
                You've reached your monthly limit. Upgrade to a company account for unlimited enquiries.
              </p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
