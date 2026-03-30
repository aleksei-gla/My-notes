import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Card } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { User, Building2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export const Profile = () => {
  const { user } = useAuthStore();

  const { data: profile } = useQuery({
    queryKey: ['user-profile'],
    queryFn: () => api.get('/users/me'),
  });

  const personalProfile = (profile as any)?.personalProfile;
  const companyProfile = (profile as any)?.companyProfile;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Profile</h1>
        <p className="text-gray-600 mt-2">Manage your account information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Account Information">
          <div className="space-y-4">
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-semibold">{user?.email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Account Type</p>
              <p className="font-semibold">{user?.accountType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Email Verified</p>
              <p className={`font-semibold ${user?.emailVerified ? 'text-green-600' : 'text-red-600'}`}>
                {user?.emailVerified ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        </Card>

        {personalProfile && (
          <Card title="Personal Profile">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-semibold">
                  {personalProfile.firstName} {personalProfile.lastName}
                </p>
              </div>
              {personalProfile.phone && (
                <div>
                  <p className="text-sm text-gray-600">Phone</p>
                  <p className="font-semibold">{personalProfile.phone}</p>
                </div>
              )}
              {personalProfile.address && (
                <div>
                  <p className="text-sm text-gray-600">Address</p>
                  <p className="font-semibold">{personalProfile.address}</p>
                </div>
              )}
            </div>
          </Card>
        )}

        {companyProfile && (
          <Card title="Company Profile">
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600">Company Name</p>
                <p className="font-semibold">{companyProfile.companyName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Company Type</p>
                <p className="font-semibold">{companyProfile.companyType}</p>
              </div>
              {companyProfile.website && (
                <div>
                  <p className="text-sm text-gray-600">Website</p>
                  <p className="font-semibold">{companyProfile.website}</p>
                </div>
              )}
            </div>
          </Card>
        )}
      </div>

      <Card>
        <div className="flex gap-4">
          <Button variant="outline">Edit Personal Profile</Button>
          {user?.accountType !== 'INDIVIDUAL' && (
            <Button variant="outline">Edit Company Profile</Button>
          )}
        </div>
      </Card>
    </div>
  );
};
