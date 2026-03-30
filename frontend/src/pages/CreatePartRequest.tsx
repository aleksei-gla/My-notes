import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { api } from '@/services/api';
import { PartsRequestBuilder } from '@/components/forms/PartsRequestBuilder';
import { Card } from '@/components/common/Card';

export const CreatePartRequest = () => {
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: (data: any) => api.post('/parts/requests', data),
    onSuccess: () => {
      navigate('/parts-requests');
    },
  });

  return (
    <div className="max-w-4xl mx-auto">
      <Card>
        <h1 className="text-3xl font-bold mb-6">Create Parts Request</h1>
        <PartsRequestBuilder onSubmit={mutation.mutate} isLoading={mutation.isPending} />
      </Card>
    </div>
  );
};
