import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Alert } from '@/components/common/Alert';
import { Badge } from '@/components/common/Badge';
import { Plus, Search, Clock, Package, Car, AlertCircle } from 'lucide-react';
import { formatRelativeTime } from '@/utils/format';
import { PartRequest, AccountType } from '@/types';

export const PartsRequests = () => {
  const { user } = useAuthStore();
  const [filters, setFilters] = useState({ status: '', search: '' });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['parts-requests', filters],
    queryFn: () => api.get(`/parts/requests?status=${filters.status}&page=1&limit=20`),
  });

  const { data: usage } = useQuery({
    queryKey: ['usage-stats'],
    queryFn: () => api.get('/billing/usage'),
    retry: false,
  });

  const requests = (data as any)?.data || [];
  const isPersonalAccount = user?.accountType === AccountType.INDIVIDUAL;
  const isMechanic = user?.accountType === AccountType.MECHANIC;
  const usageLimit = isPersonalAccount ? 3 : isMechanic ? 3 : 'Unlimited';
  const usageUsed = (usage as any)?.used || 0;
  const canCreateRequest = usageLimit === 'Unlimited' || usageUsed < usageLimit;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Parts Requests</h1>
          <p className="text-gray-600 mt-2">Manage your parts requests and track responses</p>
        </div>
        <div className="flex items-center gap-3">
          {!canCreateRequest && (
            <Alert variant="warning" className="mr-4">
              Monthly limit reached ({usageUsed}/{usageLimit}). Upgrade for unlimited access.
            </Alert>
          )}
          <Link to="/parts-requests/new">
            <Button disabled={!canCreateRequest}>
              <Plus className="w-4 h-4 mr-2" />
              New Request
            </Button>
          </Link>
        </div>
      </div>

      {/* Usage Info */}
      {usageLimit !== 'Unlimited' && (
        <Card className="bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-blue-900">Monthly Usage</p>
              <p className="text-sm text-blue-700 mt-1">
                {usageUsed} / {usageLimit} enquiries used this month
              </p>
            </div>
            <div className="w-48">
              <div className="w-full bg-blue-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    usageUsed >= usageLimit ? 'bg-red-500' : 'bg-blue-600'
                  }`}
                  style={{ width: `${Math.min((usageUsed / Number(usageLimit)) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            placeholder="Search requests..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <Select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            options={[
              { value: '', label: 'All Status' },
              { value: 'ACTIVE', label: 'Active' },
              { value: 'CLOSED', label: 'Closed' },
              { value: 'EXPIRED', label: 'Expired' },
            ]}
          />
        </div>
      </Card>

      {/* Requests List */}
      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : requests.length > 0 ? (
        <div className="space-y-4">
          {requests.map((request: PartRequest) => (
            <Card key={request.id}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <Link to={`/parts-requests/${request.id}`}>
                    <h3 className="text-lg font-semibold text-primary-600 hover:underline">
                      {request.title}
                    </h3>
                  </Link>
                  {request.description && (
                    <p className="text-gray-600 mt-1 line-clamp-2">{request.description}</p>
                  )}
                  {request.vehicle && (
                    <div className="mt-2 flex items-center gap-2 text-sm text-gray-600">
                      <Car className="w-4 h-4" />
                      <span>
                        {request.vehicle.year} {request.vehicle.make} {request.vehicle.model}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Package className="w-4 h-4" />
                      {request.requestedParts?.length || 0} parts
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatRelativeTime(request.createdAt)}
                    </span>
                    <Badge
                      variant={
                        request.status === 'ACTIVE' ? 'success' :
                        request.status === 'EXPIRED' ? 'danger' :
                        'gray'
                      }
                    >
                      {request.status}
                    </Badge>
                  </div>
                </div>
                <div className="ml-4 text-right">
                  <p className="text-sm text-gray-600">Responses</p>
                  <p className="text-2xl font-bold">{request.supplierResponses?.length || 0}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No parts requests found</p>
            <Link to="/parts-requests/new" className="mt-4 inline-block">
              <Button>Create Your First Request</Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
};
