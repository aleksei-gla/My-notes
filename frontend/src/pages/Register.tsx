import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/services/auth.service';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { AustralianAddressLookup } from '@/components/forms/AustralianAddressLookup';
import { ABNLookup } from '@/components/forms/ABNLookup';
import { User, Building2, Wrench, Package, Car } from 'lucide-react';
import { AccountType } from '@/types';

type AccountCategory = 'personal' | 'company' | null;
type CompanyType = 'parts_shop' | 'wrecker' | 'mechanic' | null;

const personalSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain uppercase, lowercase, and number'
  ),
  confirmPassword: z.string(),
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

const companySchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/),
  confirmPassword: z.string(),
  companyName: z.string().min(2, 'Company name is required'),
  abn: z.string().optional(),
  phone: z.string().min(10),
  generalManagerName: z.string().min(2, 'General Manager name is required'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const Register = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [accountCategory, setAccountCategory] = useState<AccountCategory>(null);
  const [companyType, setCompanyType] = useState<CompanyType>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [address, setAddress] = useState<any>(null);
  const [abnData, setAbnData] = useState<any>(null);

  const personalForm = useForm({
    resolver: zodResolver(personalSchema),
  });

  const companyForm = useForm({
    resolver: zodResolver(companySchema),
  });

  const handlePersonalSubmit = async (data: any) => {
    if (!address) {
      setError('Please select an address');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const { confirmPassword, ...registerData } = data;
      const response = await authService.register({
        ...registerData,
        accountType: AccountType.INDIVIDUAL,
        firstName: data.fullName.split(' ')[0],
        lastName: data.fullName.split(' ').slice(1).join(' ') || '',
      });
      setAuth(response);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompanySubmit = async (data: any) => {
    if (!address) {
      setError('Please select an address');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const { confirmPassword, ...registerData } = data;
      const accountType = companyType === 'parts_shop' 
        ? AccountType.PARTS_SHOP 
        : companyType === 'wrecker'
        ? AccountType.WRECKER
        : AccountType.MECHANIC;

      const response = await authService.register({
        ...registerData,
        accountType,
        companyName: abnData?.companyName || data.companyName,
      });
      setAuth(response);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOAuthLogin = async (provider: 'google' | 'facebook') => {
    // OAuth implementation
    alert(`${provider} OAuth login - Implementation needed`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-primary-100 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-2xl">
        <div className="text-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900">Create Your Account</h2>
          <p className="text-gray-600 mt-2">Choose your account type to get started</p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Account Category Selection */}
        {!accountCategory && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setAccountCategory('personal')}
                className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-left"
              >
                <User className="w-12 h-12 text-primary-600 mb-3" />
                <h3 className="text-xl font-semibold mb-2">Personal Account</h3>
                <p className="text-sm text-gray-600">
                  For individuals seeking vehicle parts
                </p>
              </button>

              <button
                type="button"
                onClick={() => setAccountCategory('company')}
                className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-left"
              >
                <Building2 className="w-12 h-12 text-primary-600 mb-3" />
                <h3 className="text-xl font-semibold mb-2">Company Account</h3>
                <p className="text-sm text-gray-600">
                  For businesses selling parts or services
                </p>
              </button>
            </div>

            <div className="pt-4 border-t">
              <p className="text-center text-sm text-gray-600 mb-4">Or continue with</p>
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOAuthLogin('google')}
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleOAuthLogin('facebook')}
                >
                  <svg className="w-5 h-5 mr-2" fill="#1877F2" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  Facebook
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Company Type Selection */}
        {accountCategory === 'company' && !companyType && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setAccountCategory(null)}
              className="text-sm text-primary-600 hover:underline"
            >
              ← Back to account type selection
            </button>

            <h3 className="text-xl font-semibold mb-4">Select Company Type</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setCompanyType('parts_shop')}
                className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-left"
              >
                <Package className="w-10 h-10 text-primary-600 mb-3" />
                <h4 className="font-semibold mb-1">Parts Shop</h4>
                <p className="text-xs text-gray-600">Sell vehicle parts</p>
              </button>

              <button
                type="button"
                onClick={() => setCompanyType('wrecker')}
                className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-left"
              >
                <Car className="w-10 h-10 text-primary-600 mb-3" />
                <h4 className="font-semibold mb-1">Wrecker</h4>
                <p className="text-xs text-gray-600">Sell parts from wrecked vehicles</p>
              </button>

              <button
                type="button"
                onClick={() => setCompanyType('mechanic')}
                className="p-6 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-left"
              >
                <Wrench className="w-10 h-10 text-primary-600 mb-3" />
                <h4 className="font-semibold mb-1">Mechanic / Repair Shop</h4>
                <p className="text-xs text-gray-600">Seek parts for repairs</p>
              </button>
            </div>
          </div>
        )}

        {/* Personal Registration Form */}
        {accountCategory === 'personal' && (
          <form onSubmit={personalForm.handleSubmit(handlePersonalSubmit)} className="space-y-4">
            <button
              type="button"
              onClick={() => setAccountCategory(null)}
              className="text-sm text-primary-600 hover:underline mb-4"
            >
              ← Back to account type selection
            </button>

            <h3 className="text-xl font-semibold mb-4">Personal Account Registration</h3>

            <Input
              label="Email Address *"
              type="email"
              {...personalForm.register('email')}
              error={personalForm.formState.errors.email?.message}
              placeholder="your@email.com"
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Password *"
                type="password"
                {...personalForm.register('password')}
                error={personalForm.formState.errors.password?.message}
                placeholder="••••••••"
              />

              <Input
                label="Confirm Password *"
                type="password"
                {...personalForm.register('confirmPassword')}
                error={personalForm.formState.errors.confirmPassword?.message}
                placeholder="••••••••"
              />
            </div>

            <Input
              label="Full Name *"
              {...personalForm.register('fullName')}
              error={personalForm.formState.errors.fullName?.message}
              placeholder="John Doe"
            />

            <Input
              label="Phone Number *"
              type="tel"
              {...personalForm.register('phone')}
              error={personalForm.formState.errors.phone?.message}
              placeholder="0412 345 678"
            />

            <AustralianAddressLookup
              onAddressSelect={setAddress}
              value={address}
              error={!address ? 'Address is required' : undefined}
            />

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Create Personal Account
            </Button>
          </form>
        )}

        {/* Company Registration Form */}
        {accountCategory === 'company' && companyType && (
          <form onSubmit={companyForm.handleSubmit(handleCompanySubmit)} className="space-y-4">
            <button
              type="button"
              onClick={() => setCompanyType(null)}
              className="text-sm text-primary-600 hover:underline mb-4"
            >
              ← Back to company type selection
            </button>

            <h3 className="text-xl font-semibold mb-4">
              {companyType === 'parts_shop' && 'Parts Shop Registration'}
              {companyType === 'wrecker' && 'Wrecker Registration'}
              {companyType === 'mechanic' && 'Mechanic / Repair Shop Registration'}
            </h3>

            <Input
              label="Email Address *"
              type="email"
              {...companyForm.register('email')}
              error={companyForm.formState.errors.email?.message}
              placeholder="your@email.com"
            />

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Password *"
                type="password"
                {...companyForm.register('password')}
                error={companyForm.formState.errors.password?.message}
              />

              <Input
                label="Confirm Password *"
                type="password"
                {...companyForm.register('confirmPassword')}
                error={companyForm.formState.errors.confirmPassword?.message}
              />
            </div>

            <ABNLookup
              onABNFound={(data) => {
                setAbnData(data);
                companyForm.setValue('companyName', data.companyName);
                companyForm.setValue('abn', data.abn);
              }}
              value={companyForm.watch('abn')}
            />

            {(!abnData || !abnData.companyName) && (
              <Input
                label={`${companyType === 'parts_shop' ? 'Shop' : companyType === 'wrecker' ? 'Wrecker' : 'Company'} Name *`}
                {...companyForm.register('companyName')}
                error={companyForm.formState.errors.companyName?.message}
                placeholder="Enter company name"
              />
            )}

            <Input
              label="Phone Number *"
              type="tel"
              {...companyForm.register('phone')}
              error={companyForm.formState.errors.phone?.message}
              placeholder="02 1234 5678"
            />

            <AustralianAddressLookup
              onAddressSelect={setAddress}
              value={address}
              error={!address ? 'Address is required' : undefined}
            />

            <Input
              label="General Manager's Name *"
              {...companyForm.register('generalManagerName')}
              error={companyForm.formState.errors.generalManagerName?.message}
              placeholder="John Smith"
            />

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Create Company Account
            </Button>
          </form>
        )}

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
};
