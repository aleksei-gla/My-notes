import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { Badge } from '@/components/common/Badge';
import { formatCurrency, formatRelativeTime } from '@/utils/format';
import { FileText, CheckCircle, XCircle, Clock, Eye, Package } from 'lucide-react';

export const SupplierResponses = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['supplier-responses'],
    queryFn: () => api.get('/supplier/responses'),
  });

  const responses = (data as any)?.data || [];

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
          {responses.map((response: any) => {
            const availableParts = response.responseParts?.filter((p: any) => p.availabilityStatus === 'IN_STOCK').length || 0;
            const totalParts = response.responseParts?.length || 0;
            
            return (
              <Card key={response.id} className="hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <FileText className="w-5 h-5 text-primary-600" />
                      <Link to={`/parts-requests/${response.partRequestId}`}>
                        <h3 className="font-semibold text-primary-600 hover:underline">
                          Response to: {response.partRequest?.title || 'Parts Request'}
                        </h3>
                      </Link>
                      <Badge
                        variant={
                          response.status === 'ACCEPTED' ? 'success' :
                          response.status === 'REJECTED' ? 'danger' :
                          'warning'
                        }
                      >
                        {response.status}
                      </Badge>
                    </div>
                    
                    {response.message && (
                      <p className="text-gray-600 mb-4">{response.message}</p>
                    )}

                    {/* Parts Summary */}
                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Package className="w-4 h-4 text-gray-600" />
                        <span className="text-sm font-medium">Parts Availability</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-green-700 font-medium">{availableParts} Available</span>
                        </span>
                        {totalParts - availableParts > 0 && (
                          <span className="flex items-center gap-2">
                            <XCircle className="w-4 h-4 text-red-600" />
                            <span className="text-red-700">{totalParts - availableParts} Not Available</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      {response.totalPrice > 0 && (
                        <div>
                          <p className="text-gray-600">Total Price</p>
                          <p className="font-semibold text-lg text-primary-600">{formatCurrency(response.totalPrice)}</p>
                        </div>
                      )}
                      {response.shippingCost > 0 && (
                        <div>
                          <p className="text-gray-600">Shipping</p>
                          <p className="font-semibold">{formatCurrency(response.shippingCost)}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-gray-600">Total Parts</p>
                        <p className="font-semibold">{totalParts}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Responded</p>
                        <p className="font-semibold flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatRelativeTime(response.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4">
                    <Link to={`/parts-requests/${response.partRequestId}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-2" />
                        View Request
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 mb-2">No responses yet</p>
            <p className="text-sm text-gray-500">Responses to your parts requests will appear here</p>
          </div>
        </Card>
      )}
    </div>
  );
};
