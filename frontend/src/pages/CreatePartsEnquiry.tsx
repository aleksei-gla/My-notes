import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/store/authStore';
import { Card } from '@/components/common/Card';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Alert } from '@/components/common/Alert';
import { VehicleIdentification } from '@/components/forms/VehicleIdentification';
import { Plus, Trash2, Send, Package, Car, AlertCircle } from 'lucide-react';
import { AccountType } from '@/types';

const enquirySchema = z.object({
  searchTarget: z.enum(['parts_shop', 'wrecker']),
  vehicle: z.object({
    vin: z.string().optional(),
    rego: z.string().optional(),
    state: z.string().optional(),
    year: z.number(),
    make: z.string(),
    model: z.string(),
    engineType: z.string(),
    bodyType: z.string(),
    transmissionType: z.string(),
    engineCode: z.string().optional(),
  }),
  parts: z.array(z.object({
    partName: z.string().min(1, 'Part name is required'),
    partNumber: z.string().optional(),
  })).min(1, 'At least one part is required'),
});

type EnquiryForm = z.infer<typeof enquirySchema>;

export const CreatePartsEnquiry = () => {
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState<any>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<EnquiryForm>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      searchTarget: 'parts_shop',
      parts: [{ partName: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'parts',
  });

  const searchTarget = watch('searchTarget');

  const mutation = useMutation({
    mutationFn: (data: any) => api.post('/parts/requests', {
      title: `Parts Request for ${data.vehicle.year} ${data.vehicle.make} ${data.vehicle.model}`,
      requestTarget: data.searchTarget === 'parts_shop' ? 'PARTS_SHOPS_ONLY' : 'WRECKERS_ONLY',
      vehicleId: null,
      requestedParts: data.parts.map((p: any) => ({
        partName: p.partName,
        partNumber: p.partNumber,
        condition: 'any',
        quantity: 1,
      })),
    }),
    onSuccess: () => {
      navigate('/parts-requests');
    },
  });

  const onSubmit = (data: EnquiryForm) => {
    if (!vehicle) {
      alert('Please identify your vehicle first');
      return;
    }
    mutation.mutate({ ...data, vehicle });
  };

  if (!canCreateRequest) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Create Parts Enquiry</h1>
        <p className="text-gray-600 mt-2">Search for parts from parts shops or wreckers</p>
      </div>

      {/* Usage Warning */}
      {usageLimit !== 'Unlimited' && usageUsed >= usageLimit - 1 && (
        <Alert variant="warning">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            <div>
              <p className="font-semibold">Usage Limit Warning</p>
              <p className="text-sm mt-1">
                You have {usageLimit - usageUsed} enquiry{usageLimit - usageUsed !== 1 ? 'ies' : ''} remaining this month.
              </p>
            </div>
          </div>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Search Target Selection */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Where do you want to search? *</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setValue('searchTarget', 'parts_shop')}
              className={`p-6 border-2 rounded-lg text-left transition-all ${
                searchTarget === 'parts_shop'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Package className="w-10 h-10 text-primary-600 mb-3" />
              <h3 className="font-semibold mb-1">Parts Shop</h3>
              <p className="text-sm text-gray-600">Search from parts shops</p>
            </button>

            <button
              type="button"
              onClick={() => setValue('searchTarget', 'wrecker')}
              className={`p-6 border-2 rounded-lg text-left transition-all ${
                searchTarget === 'wrecker'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Car className="w-10 h-10 text-primary-600 mb-3" />
              <h3 className="font-semibold mb-1">Wrecker</h3>
              <p className="text-sm text-gray-600">Search from wreckers</p>
            </button>
          </div>
        </Card>

        {/* Vehicle Identification */}
        <Card>
          <h2 className="text-lg font-semibold mb-4">Vehicle Identification *</h2>
          <VehicleIdentification
            onVehicleIdentified={(vehicleData) => {
              setVehicle(vehicleData);
              setValue('vehicle', vehicleData);
            }}
            value={vehicle}
          />
          {errors.vehicle && (
            <p className="mt-2 text-sm text-red-600">Please identify your vehicle</p>
          )}
        </Card>

        {/* Parts Request Form */}
        {vehicle && (
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Requested Parts *</h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ partName: '', partNumber: '' })}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Part
              </Button>
            </div>

            <div className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium">Part {index + 1}</h4>
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => remove(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Part Name *"
                      {...register(`parts.${index}.partName`)}
                      error={errors.parts?.[index]?.partName?.message}
                      placeholder="e.g., Front Bumper"
                    />

                    <Input
                      label="Part Number (Optional)"
                      {...register(`parts.${index}.partNumber`)}
                      placeholder="e.g., 12345-ABC"
                    />
                  </div>
                </div>
              ))}
            </div>

            {errors.parts && (
              <p className="mt-2 text-sm text-red-600">{errors.parts.message}</p>
            )}
          </Card>
        )}

        {/* Submit Button */}
        {vehicle && (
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
              type="submit"
              className="flex-1"
              isLoading={mutation.isPending}
            >
              <Send className="w-4 h-4 mr-2" />
              Send Enquiry
            </Button>
          </div>
        )}
      </form>
    </div>
  );
};
