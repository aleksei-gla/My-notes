import { useState } from 'react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Search, Building2, CheckCircle, XCircle } from 'lucide-react';

interface ABNData {
  abn: string;
  acn?: string;
  companyName: string;
  status: string;
  address?: {
    state: string;
    postcode: string;
  };
}

interface ABNLookupProps {
  onABNFound: (data: ABNData) => void;
  value?: string;
  error?: string;
  label?: string;
}

export const ABNLookup = ({ onABNFound, value, error, label = 'ABN or ACN *' }: ABNLookupProps) => {
  const [abnInput, setAbnInput] = useState(value || '');
  const [isSearching, setIsSearching] = useState(false);
  const [abnData, setAbnData] = useState<ABNData | null>(null);
  const [lookupError, setLookupError] = useState('');

  const formatABN = (value: string): string => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');
    
    // Format ABN (11 digits) or ACN (9 digits)
    if (digits.length === 11) {
      // Format as ABN: XX XXX XXX XXX
      return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{3})/, '$1 $2 $3 $4');
    } else if (digits.length === 9) {
      // Format as ACN: XXX XXX XXX
      return digits.replace(/(\d{3})(\d{3})(\d{3})/, '$1 $2 $3');
    }
    return digits;
  };

  const validateABN = (abn: string): boolean => {
    const cleanABN = abn.replace(/\s/g, '');
    
    // ABN must be 11 digits
    if (cleanABN.length !== 11) return false;
    
    // ABN checksum validation
    const weights = [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19];
    let sum = 0;
    
    for (let i = 0; i < 11; i++) {
      sum += parseInt(cleanABN[i]) * weights[i];
    }
    
    return sum % 89 === 0;
  };

  const handleLookup = async () => {
    const cleanABN = abnInput.replace(/\s/g, '');
    
    if (cleanABN.length !== 11 && cleanABN.length !== 9) {
      setLookupError('ABN must be 11 digits or ACN must be 9 digits');
      return;
    }

    if (cleanABN.length === 11 && !validateABN(cleanABN)) {
      setLookupError('Invalid ABN format');
      return;
    }

    setIsSearching(true);
    setLookupError('');

    try {
      // Placeholder for Australian Business Register API
      // In production, integrate with ABR API
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock response
      const mockData: ABNData = {
        abn: cleanABN,
        companyName: 'Sample Company Pty Ltd',
        status: 'Active',
        address: {
          state: 'NSW',
          postcode: '2000',
        },
      };

      setAbnData(mockData);
      onABNFound(mockData);
    } catch (error: any) {
      setLookupError(error.message || 'Failed to lookup ABN. Please enter company name manually.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleClear = () => {
    setAbnInput('');
    setAbnData(null);
    setLookupError('');
    onABNFound({
      abn: '',
      companyName: '',
      status: '',
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="label">{label}</label>
        <div className="flex gap-2">
          <Input
            placeholder="Enter ABN (11 digits) or ACN (9 digits)"
            value={formatABN(abnInput)}
            onChange={(e) => {
              const formatted = formatABN(e.target.value);
              setAbnInput(formatted);
              setLookupError('');
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleLookup();
              }
            }}
            maxLength={14} // 11 digits + 3 spaces for ABN
            className="flex-1"
            error={error || lookupError}
          />
          <Button
            type="button"
            onClick={handleLookup}
            isLoading={isSearching}
            disabled={!abnInput.replace(/\s/g, '')}
          >
            <Search className="w-4 h-4" />
          </Button>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Enter 11-digit ABN or 9-digit ACN to automatically retrieve company details
        </p>
      </div>

      {/* ABN Lookup Results */}
      {abnData && abnData.companyName && (
        <div className="border border-green-500 rounded-lg p-4 bg-green-50">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-semibold text-green-900">{abnData.companyName}</p>
                <div className="mt-2 space-y-1 text-sm">
                  <p className="text-gray-700">
                    <span className="font-medium">ABN:</span> {abnData.abn.replace(/(\d{2})(\d{3})(\d{3})(\d{3})/, '$1 $2 $3 $4')}
                  </p>
                  {abnData.acn && (
                    <p className="text-gray-700">
                      <span className="font-medium">ACN:</span> {abnData.acn}
                    </p>
                  )}
                  <p className="text-gray-700">
                    <span className="font-medium">Status:</span>{' '}
                    <span className={`px-2 py-0.5 rounded text-xs ${
                      abnData.status === 'Active' ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-800'
                    }`}>
                      {abnData.status}
                    </span>
                  </p>
                  {abnData.address && (
                    <p className="text-gray-700">
                      <span className="font-medium">Location:</span> {abnData.address.state} {abnData.address.postcode}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="text-sm text-red-600 hover:underline"
            >
              Change
            </button>
          </div>
        </div>
      )}

      {/* Manual Entry Option */}
      {lookupError && (
        <div className="border border-yellow-500 rounded-lg p-4 bg-yellow-50">
          <div className="flex items-start gap-2">
            <XCircle className="w-5 h-5 text-yellow-600 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-yellow-800">{lookupError}</p>
              <p className="text-xs text-yellow-700 mt-1">
                You can continue with manual entry. The company name field will appear below.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
