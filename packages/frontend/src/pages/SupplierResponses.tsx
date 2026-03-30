import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Card } from '@/components/common/Card';
import { formatCurrency, formatRelativeTime } from '@/utils/format';
import { FileText, CheckCircle, XCircle, Clock } from 'lucide-react';

export const SupplierResponses = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['supplier-responses'],
    queryFn: () => api.get('/supplier/responses'),
  });

  const responses = data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Supplier Responses</h1>
        <p className="text-gray-600 mt-2">View and manage responses to your parts requests</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : responses.length > 0 ? (
        <div className="space-y-4">
          {responses.map((response: any) => (
            <Card key={response.id}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <FileText className="w-5 h-5 text-primary-600" />
                    <h3 className="font-semibold">Response to Request</h3>
                    <span className={`px-2 py-1 rounded text-xs ${
                      response.status === 'ACCEPTED' ? 'bg-green-100 text-green-700' :
                      response.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                      'bg-yellow-100 text-yellow-700'
                    }`}>
                      {response.status}
                    </span>
                  </div>
                  {response.message && (
                    <p className="text-gray-600 mb-3">{response.message}</p>
                  )}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    {response.totalPrice && (
                      <div>
                        <p className="text-gray-600">Total Price</p>
                        <p className="font-semibold">{formatCurrency(response.totalPrice)}</p>
                      </div>
                    )}
                    {response.shippingCost && (
                      <div>
                        <p className="text-gray-600">Shipping</p>
                        <p className="font-semibold">{formatCurrency(response.shippingCost)}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-gray-600">Parts</p>
                      <p className="font-semibold">{response.responseParts?.length || 0}</p>
                    </div>
                    <div>
                      <p className="text-gray-600">Responded</p>
                      <p className="font-semibold">{formatRelativeTime(response.respondedAt)}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No responses yet</p>
          </div>
        </Card>
      )}
    </div>
  );
};
