import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Card } from '@/components/common/Card';
import { Package, FileText, MessageSquare, DollarSign, TrendingUp, Clock } from 'lucide-react';
import { formatCurrency, formatRelativeTime } from '@/utils/format';

export const Dashboard = () => {
  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.get('/parts/requests?limit=5'),
  });

  const recentRequests = stats?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your parts requests.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active Requests</p>
              <p className="text-2xl font-bold mt-1">12</p>
            </div>
            <Package className="w-10 h-10 text-primary-600" />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Responses Received</p>
              <p className="text-2xl font-bold mt-1">28</p>
            </div>
            <FileText className="w-10 h-10 text-green-600" />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Unread Messages</p>
              <p className="text-2xl font-bold mt-1">5</p>
            </div>
            <MessageSquare className="w-10 h-10 text-blue-600" />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold mt-1">{formatCurrency(1250)}</p>
            </div>
            <DollarSign className="w-10 h-10 text-yellow-600" />
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Recent Parts Requests">
          <div className="space-y-4">
            {recentRequests.length > 0 ? (
              recentRequests.map((request: any) => (
                <div key={request.id} className="border-b pb-4 last:border-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold">{request.title}</h4>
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
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">No recent requests</p>
            )}
          </div>
        </Card>

        <Card title="Quick Actions">
          <div className="space-y-3">
            <a href="/parts-requests/new" className="block p-4 border rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <Package className="w-5 h-5 text-primary-600" />
                <span className="font-medium">Create New Parts Request</span>
              </div>
            </a>
            <a href="/supplier-responses" className="block p-4 border rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-green-600" />
                <span className="font-medium">View Supplier Responses</span>
              </div>
            </a>
            <a href="/chat" className="block p-4 border rounded-lg hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Open Chat</span>
              </div>
            </a>
          </div>
        </Card>
      </div>
    </div>
  );
};
