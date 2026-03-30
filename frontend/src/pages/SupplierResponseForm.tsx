import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Card } from '@/components/common/Card';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { CheckCircle, XCircle, DollarSign, Send } from 'lucide-react';
import { formatCurrency } from '@/utils/format';

export const SupplierResponseForm = () => {
  const { requestId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [responses, setResponses] = useState<Record<string, { available: boolean; price?: number }>>({});

  const { data: request, isLoading } = useQuery({
    queryKey: ['part-request', requestId],
    queryFn: () => api.get(`/parts/requests/${requestId}`),
    enabled: !!requestId,
  });

  const mutation = useMutation({
    mutationFn: (data: any) => api.post('/supplier/responses', {
      partRequestId: requestId,
      message: data.message,
      responseParts: data.responseParts,
      totalPrice: data.totalPrice,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['part-request', requestId] });
      navigate('/supplier-responses');
    },
  });

  const handleAvailabilityChange = (partId: string, available: boolean) => {
    setResponses({
      ...responses,
      [partId]: {
        available,
        price: available ? responses[partId]?.price : undefined,
      },
    });
  };

  const handlePriceChange = (partId: string, price: number) => {
    setResponses({
      ...responses,
      [partId]: {
        ...responses[partId],
        price,
      },
    });
  };

  const handleSubmit = () => {
    const responseParts = request?.requestedParts?.map((part: any) => ({
      requestedPartId: part.id,
      partName: part.partName,
      partNumber: part.partNumber,
      condition: 'used',
      availabilityStatus: responses[part.id]?.available ? 'IN_STOCK' : 'OUT_OF_STOCK',
      quantity: part.quantity,
      unitPrice: responses[part.id]?.price || 0,
    })) || [];

    const totalPrice = responseParts
      .filter((p: any) => p.availabilityStatus === 'IN_STOCK')
      .reduce((sum: number, p: any) => sum + (p.unitPrice * p.quantity), 0);

    mutation.mutate({
      message: `Response to parts request for ${request?.vehicle?.make} ${request?.vehicle?.model}`,
      responseParts,
      totalPrice,
    });
  };

  if (isLoading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (!request) {
    return <div className="text-center py-12">Request not found</div>;
  }

  const allPartsResponded = request.requestedParts?.every((part: any) => responses[part.id] !== undefined);
  const hasAvailableParts = Object.values(responses).some((r) => r.available);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Respond to Parts Request</h1>
        <p className="text-gray-600 mt-2">Provide availability and pricing for requested parts</p>
      </div>

      {/* Request Details */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Request Details</h2>
        <div className="space-y-2 text-sm">
          <p><span className="font-medium">Vehicle:</span> {request.vehicle?.year} {request.vehicle?.make} {request.vehicle?.model}</p>
          {request.vehicle?.vin && <p><span className="font-medium">VIN:</span> {request.vehicle.vin}</p>}
          {request.vehicle?.rego && <p><span className="font-medium">REGO:</span> {request.vehicle.rego} ({request.vehicle.state})</p>}
          <p><span className="font-medium">Requested by:</span> {request.user?.email || 'Parts Seeker'}</p>
        </div>
      </Card>

      {/* Parts Response Form */}
      <Card>
        <h2 className="text-lg font-semibold mb-4">Parts Availability</h2>
        <div className="space-y-6">
          {request.requestedParts?.map((part: any) => (
            <div key={part.id} className="border rounded-lg p-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{part.partName}</h3>
                  {part.partNumber && (
                    <p className="text-sm text-gray-600">Part Number: {part.partNumber}</p>
                  )}
                  <p className="text-sm text-gray-600">Quantity: {part.quantity}</p>
                </div>
              </div>

              {/* Availability Selector */}
              <div className="mb-4">
                <label className="label mb-2">Availability *</label>
                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => handleAvailabilityChange(part.id, true)}
                    className={`flex-1 p-4 border-2 rounded-lg transition-all ${
                      responses[part.id]?.available === true
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <CheckCircle className={`w-8 h-8 mx-auto mb-2 ${
                      responses[part.id]?.available === true ? 'text-green-600' : 'text-gray-400'
                    }`} />
                    <p className="font-semibold">Yes, Available</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleAvailabilityChange(part.id, false)}
                    className={`flex-1 p-4 border-2 rounded-lg transition-all ${
                      responses[part.id]?.available === false
                        ? 'border-red-500 bg-red-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <XCircle className={`w-8 h-8 mx-auto mb-2 ${
                      responses[part.id]?.available === false ? 'text-red-600' : 'text-gray-400'
                    }`} />
                    <p className="font-semibold">No, Not Available</p>
                  </button>
                </div>
              </div>

              {/* Price Input (only if available) */}
              {responses[part.id]?.available === true && (
                <div className="mt-4">
                  <Input
                    label="Price per Unit (AUD) *"
                    type="number"
                    step="0.01"
                    min="0"
                    value={responses[part.id]?.price || ''}
                    onChange={(e) => handlePriceChange(part.id, parseFloat(e.target.value))}
                    placeholder="0.00"
                  />
                  {responses[part.id]?.price && (
                    <p className="mt-2 text-sm text-gray-600">
                      Total for {part.quantity} unit(s): {formatCurrency((responses[part.id]?.price || 0) * part.quantity)}
                    </p>
                  )}
                </div>
              )}

              {/* Not Available Message */}
              {responses[part.id]?.available === false && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800">This part is not available</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Summary */}
      {allPartsResponded && (
        <Card className="bg-blue-50 border-blue-200">
          <h3 className="font-semibold mb-2">Response Summary</h3>
          <div className="space-y-1 text-sm">
            <p>
              Available Parts: {Object.values(responses).filter((r) => r.available).length} / {request.requestedParts?.length}
            </p>
            {hasAvailableParts && (
              <p className="font-semibold text-lg">
                Total Price: {formatCurrency(
                  Object.entries(responses)
                    .filter(([_, r]) => r.available && r.price)
                    .reduce((sum, [partId, r]) => {
                      const part = request.requestedParts?.find((p: any) => p.id === partId);
                      return sum + ((r.price || 0) * (part?.quantity || 1));
                    }, 0)
                )}
              </p>
            )}
          </div>
        </Card>
      )}

      {/* Submit Button */}
      <div className="flex gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => navigate('/parts-requests')}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={handleSubmit}
          disabled={!allPartsResponded}
          isLoading={mutation.isPending}
          className="flex-1"
        >
          <Send className="w-4 h-4 mr-2" />
          Send Response
        </Button>
      </div>
    </div>
  );
};
