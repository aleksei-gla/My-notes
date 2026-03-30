import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Textarea } from '@/components/common/Textarea';
import { Button } from '@/components/common/Button';
import { Plus, Trash2 } from 'lucide-react';

const partRequestSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  requestTarget: z.string().min(1, 'Request target is required'),
  urgency: z.string().min(1, 'Urgency is required'),
  requestedParts: z
    .array(
      z.object({
        partName: z.string().min(1, 'Part name is required'),
        partNumber: z.string().optional(),
        oemNumber: z.string().optional(),
        condition: z.string().min(1, 'Condition is required'),
        quantity: z.number().min(1, 'Quantity must be at least 1'),
      })
    )
    .min(1, 'At least one part is required'),
});

type PartRequestForm = z.infer<typeof partRequestSchema>;

interface PartsRequestBuilderProps {
  onSubmit: (data: PartRequestForm) => void;
  isLoading?: boolean;
}

export const PartsRequestBuilder = ({ onSubmit, isLoading }: PartsRequestBuilderProps) => {
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<PartRequestForm>({
    resolver: zodResolver(partRequestSchema),
    defaultValues: {
      requestedParts: [{ partName: '', condition: 'any', quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'requestedParts',
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Input
        label="Request Title"
        {...register('title')}
        error={errors.title?.message}
        placeholder="e.g., Need Front Bumper for 2020 Toyota Camry"
      />

      <Textarea
        label="Description"
        {...register('description')}
        error={errors.description?.message}
        placeholder="Additional details about your request..."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Select
          label="Request Target"
          {...register('requestTarget')}
          error={errors.requestTarget?.message}
          options={[
            { value: 'ALL', label: 'All Suppliers' },
            { value: 'WRECKERS_ONLY', label: 'Wreckers Only' },
            { value: 'PARTS_SHOPS_ONLY', label: 'Parts Shops Only' },
            { value: 'MECHANICS_ONLY', label: 'Mechanics Only' },
          ]}
        />

        <Select
          label="Urgency"
          {...register('urgency')}
          error={errors.urgency?.message}
          options={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
          ]}
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Requested Parts</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => append({ partName: '', condition: 'any', quantity: 1 })}
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Part
          </Button>
        </div>

        {fields.map((field, index) => (
          <div key={field.id} className="card space-y-4">
            <div className="flex items-center justify-between">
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
                label="Part Name"
                {...register(`requestedParts.${index}.partName`)}
                error={errors.requestedParts?.[index]?.partName?.message}
                placeholder="e.g., Front Bumper"
              />

              <Input
                label="Part Number (Optional)"
                {...register(`requestedParts.${index}.partNumber`)}
                placeholder="e.g., 12345-ABC"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="OEM Number (Optional)"
                {...register(`requestedParts.${index}.oemNumber`)}
                placeholder="e.g., OEM-12345"
              />

              <Select
                label="Condition"
                {...register(`requestedParts.${index}.condition`)}
                error={errors.requestedParts?.[index]?.condition?.message}
                options={[
                  { value: 'any', label: 'Any' },
                  { value: 'new', label: 'New' },
                  { value: 'used', label: 'Used' },
                  { value: 'refurbished', label: 'Refurbished' },
                ]}
              />

              <Input
                label="Quantity"
                type="number"
                {...register(`requestedParts.${index}.quantity`, { valueAsNumber: true })}
                error={errors.requestedParts?.[index]?.quantity?.message}
              />
            </div>
          </div>
        ))}
      </div>

      <Button type="submit" className="w-full" isLoading={isLoading}>
        Create Parts Request
      </Button>
    </form>
  );
};
