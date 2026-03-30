import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Plus, Search, Clock, Package } from 'lucide-react';
import { formatRelativeTime } from '@/utils/format';
import { PartRequest } from '@/types';

export const PartsRequests = () => {
  const [filters, setFilters] = useState({ status: '', search: '' });
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['parts-requests', filters],
    queryFn: () => api.get(`/parts/requests?status=${filters.status}&page=1&limit=20`),
  });

  const requests = (data as any)?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Parts Requests</h1>
          <p className="text-gray-600 mt-2">Manage your parts requests and track responses</p>
        </div>
        <Link to="/parts-requests/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Request
          </Button>
        </Link>
      </div>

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
                  <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Package className="w-4 h-4" />
                      {request.requestedParts?.length || 0} parts
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {formatRelativeTime(request.createdAt)}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      request.status === 'ACTIVE' ? 'bg-green-100 text-green-700' :
                      request.status === 'EXPIRED' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {request.status}
                    </span>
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
