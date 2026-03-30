import { useState } from 'react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Search, MapPin } from 'lucide-react';

interface Address {
  addressLine1: string;
  addressLine2?: string;
  suburb: string;
  state: string;
  postcode: string;
  country: string;
}

interface AustralianAddressLookupProps {
  onAddressSelect: (address: Address) => void;
  value?: Address;
  error?: string;
}

export const AustralianAddressLookup = ({ onAddressSelect, value, error }: AustralianAddressLookupProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Address[]>([]);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [manualAddress, setManualAddress] = useState<Address>(value || {
    addressLine1: '',
    suburb: '',
    state: '',
    postcode: '',
    country: 'Australia',
  });

  const australianStates = [
    { value: 'NSW', label: 'New South Wales' },
    { value: 'VIC', label: 'Victoria' },
    { value: 'QLD', label: 'Queensland' },
    { value: 'WA', label: 'Western Australia' },
    { value: 'SA', label: 'South Australia' },
    { value: 'TAS', label: 'Tasmania' },
    { value: 'ACT', label: 'Australian Capital Territory' },
    { value: 'NT', label: 'Northern Territory' },
  ];

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      // Placeholder for Australian Address Database API
      // In production, integrate with Australia Post API or similar
      const mockResults: Address[] = [
        {
          addressLine1: '123 Main Street',
          suburb: 'Sydney',
          state: 'NSW',
          postcode: '2000',
          country: 'Australia',
        },
        {
          addressLine1: '456 Collins Street',
          suburb: 'Melbourne',
          state: 'VIC',
          postcode: '3000',
          country: 'Australia',
        },
      ];

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      setSearchResults(mockResults);
    } catch (error) {
      console.error('Address lookup failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectAddress = (address: Address) => {
    onAddressSelect(address);
    setSearchResults([]);
    setSearchQuery('');
    setShowManualEntry(false);
  };

  const handleManualEntry = () => {
    setShowManualEntry(true);
    setSearchResults([]);
  };

  const handleManualSubmit = () => {
    if (manualAddress.addressLine1 && manualAddress.suburb && manualAddress.state && manualAddress.postcode) {
      onAddressSelect(manualAddress);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="label">Address Search *</label>
        <div className="flex gap-2">
          <Input
            placeholder="Enter address (e.g., 123 Main St, Sydney NSW 2000)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Button
            type="button"
            onClick={handleSearch}
            isLoading={isSearching}
            disabled={!searchQuery.trim()}
          >
            <Search className="w-4 h-4" />
          </Button>
        </div>
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="border rounded-lg p-4 space-y-2 max-h-60 overflow-y-auto">
          {searchResults.map((address, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSelectAddress(address)}
              className="w-full text-left p-3 border rounded hover:bg-gray-50 transition-colors"
            >
              <div className="flex items-start gap-2">
                <MapPin className="w-5 h-5 text-primary-600 mt-0.5" />
                <div>
                  <p className="font-medium">{address.addressLine1}</p>
                  <p className="text-sm text-gray-600">
                    {address.suburb}, {address.state} {address.postcode}
                  </p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Manual Entry Option */}
      {!showManualEntry && searchResults.length === 0 && (
        <button
          type="button"
          onClick={handleManualEntry}
          className="text-sm text-primary-600 hover:underline"
        >
          Can't find your address? Enter manually
        </button>
      )}

      {/* Manual Entry Form */}
      {showManualEntry && (
        <div className="border rounded-lg p-4 space-y-4 bg-gray-50">
          <h4 className="font-semibold">Enter Address Manually</h4>
          
          <Input
            label="Address Line 1 *"
            value={manualAddress.addressLine1}
            onChange={(e) => setManualAddress({ ...manualAddress, addressLine1: e.target.value })}
            placeholder="Street number and name"
          />

          <Input
            label="Address Line 2 (Optional)"
            value={manualAddress.addressLine2 || ''}
            onChange={(e) => setManualAddress({ ...manualAddress, addressLine2: e.target.value })}
            placeholder="Unit, apartment, etc."
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Suburb *"
              value={manualAddress.suburb}
              onChange={(e) => setManualAddress({ ...manualAddress, suburb: e.target.value })}
            />

            <div>
              <label className="label">State *</label>
              <select
                value={manualAddress.state}
                onChange={(e) => setManualAddress({ ...manualAddress, state: e.target.value })}
                className="input"
              >
                <option value="">Select State</option>
                {australianStates.map((state) => (
                  <option key={state.value} value={state.value}>
                    {state.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Postcode *"
              value={manualAddress.postcode}
              onChange={(e) => setManualAddress({ ...manualAddress, postcode: e.target.value })}
              placeholder="e.g., 2000"
              maxLength={4}
            />

            <Input
              label="Country"
              value={manualAddress.country}
              disabled
            />
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              onClick={handleManualSubmit}
              disabled={!manualAddress.addressLine1 || !manualAddress.suburb || !manualAddress.state || !manualAddress.postcode}
            >
              Use This Address
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setShowManualEntry(false);
                setManualAddress({
                  addressLine1: '',
                  suburb: '',
                  state: '',
                  postcode: '',
                  country: 'Australia',
                });
              }}
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Selected Address Display */}
      {value && value.addressLine1 && !showManualEntry && (
        <div className="border border-green-500 rounded-lg p-4 bg-green-50">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-2">
              <MapPin className="w-5 h-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium">{value.addressLine1}</p>
                {value.addressLine2 && <p>{value.addressLine2}</p>}
                <p className="text-sm text-gray-600">
                  {value.suburb}, {value.state} {value.postcode}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onAddressSelect({
                addressLine1: '',
                suburb: '',
                state: '',
                postcode: '',
                country: 'Australia',
              })}
              className="text-sm text-red-600 hover:underline"
            >
              Change
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
