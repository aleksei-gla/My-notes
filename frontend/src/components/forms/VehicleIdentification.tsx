import { useState } from 'react';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import { Button } from '@/components/common/Button';
import { Car, Hash, FileText } from 'lucide-react';

interface VehicleData {
  vin?: string;
  rego?: string;
  state?: string;
  year: number;
  make: string;
  model: string;
  engineType: string;
  bodyType: string;
  transmissionType: string;
  engineCode: string;
}

interface VehicleIdentificationProps {
  onVehicleIdentified: (vehicle: VehicleData) => void;
  value?: VehicleData;
}

type IdentificationMethod = 'rego' | 'vin' | 'manual';

export const VehicleIdentification = ({ onVehicleIdentified, value }: VehicleIdentificationProps) => {
  const [method, setMethod] = useState<IdentificationMethod>('rego');
  const [rego, setRego] = useState(value?.rego || '');
  const [state, setState] = useState(value?.state || '');
  const [vin, setVin] = useState(value?.vin || '');
  const [isSearching, setIsSearching] = useState(false);
  const [vehicleData, setVehicleData] = useState<VehicleData | null>(value || null);
  const [manualVehicle, setManualVehicle] = useState<VehicleData>(value || {
    year: new Date().getFullYear(),
    make: '',
    model: '',
    engineType: '',
    bodyType: '',
    transmissionType: '',
    engineCode: '',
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

  const makes = [
    'Toyota', 'Holden', 'Ford', 'Mazda', 'Mitsubishi', 'Hyundai', 'Kia',
    'Nissan', 'Subaru', 'Honda', 'Volkswagen', 'BMW', 'Mercedes-Benz',
    'Audi', 'Lexus', 'Jeep', 'Land Rover', 'Porsche', 'Volvo', 'Other'
  ];

  const bodyTypes = [
    'Sedan', 'Hatchback', 'Wagon', 'SUV', 'Ute', 'Van', 'Coupe',
    'Convertible', 'People Mover', 'Other'
  ];

  const transmissionTypes = [
    'Manual', 'Automatic', 'CVT', 'Dual Clutch', 'Other'
  ];

  const engineTypes = [
    'Petrol', 'Diesel', 'Electric', 'Hybrid', 'Plug-in Hybrid', 'LPG', 'Other'
  ];

  const handleRegoLookup = async () => {
    if (!rego.trim() || !state) return;

    setIsSearching(true);
    try {
      // Placeholder for Australian number plate recognition service
      // In production, integrate with appropriate API
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock vehicle data
      const mockVehicle: VehicleData = {
        rego: rego.toUpperCase(),
        state,
        vin: '1HGBH41JXMN109186',
        year: 2020,
        make: 'Toyota',
        model: 'Camry',
        engineType: 'Petrol',
        bodyType: 'Sedan',
        transmissionType: 'Automatic',
        engineCode: '2GR-FE',
      };

      setVehicleData(mockVehicle);
      onVehicleIdentified(mockVehicle);
    } catch (error) {
      console.error('REGO lookup failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleVINLookup = async () => {
    if (!vin.trim() || vin.length !== 17) return;

    setIsSearching(true);
    try {
      // Placeholder for VIN lookup service
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Mock vehicle data from VIN
      const mockVehicle: VehicleData = {
        vin: vin.toUpperCase(),
        year: 2020,
        make: 'Toyota',
        model: 'Camry',
        engineType: 'Petrol',
        bodyType: 'Sedan',
        transmissionType: 'Automatic',
        engineCode: '2GR-FE',
      };

      setVehicleData(mockVehicle);
      onVehicleIdentified(mockVehicle);
    } catch (error) {
      console.error('VIN lookup failed:', error);
    } finally {
      setIsSearching(false);
    }
  };

  const handleManualSubmit = () => {
    if (
      manualVehicle.year &&
      manualVehicle.make &&
      manualVehicle.model &&
      manualVehicle.engineType &&
      manualVehicle.bodyType &&
      manualVehicle.transmissionType
    ) {
      setVehicleData(manualVehicle);
      onVehicleIdentified(manualVehicle);
    }
  };

  return (
    <div className="space-y-6">
      {/* Method Selection */}
      {!vehicleData && (
        <div>
          <label className="label">Vehicle Identification Method *</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={() => setMethod('rego')}
              className={`p-4 border-2 rounded-lg text-left transition-all ${
                method === 'rego'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Car className="w-8 h-8 text-primary-600 mb-2" />
              <h3 className="font-semibold mb-1">REGO Number</h3>
              <p className="text-sm text-gray-600">Enter license plate number</p>
            </button>

            <button
              type="button"
              onClick={() => setMethod('vin')}
              className={`p-4 border-2 rounded-lg text-left transition-all ${
                method === 'vin'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <Hash className="w-8 h-8 text-primary-600 mb-2" />
              <h3 className="font-semibold mb-1">VIN Number</h3>
              <p className="text-sm text-gray-600">Enter 17-character VIN</p>
            </button>

            <button
              type="button"
              onClick={() => setMethod('manual')}
              className={`p-4 border-2 rounded-lg text-left transition-all ${
                method === 'manual'
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <FileText className="w-8 h-8 text-primary-600 mb-2" />
              <h3 className="font-semibold mb-1">Manual Entry</h3>
              <p className="text-sm text-gray-600">Enter details manually</p>
            </button>
          </div>
        </div>
      )}

      {/* REGO Method */}
      {method === 'rego' && !vehicleData && (
        <div className="card space-y-4">
          <h3 className="text-lg font-semibold">Enter REGO Number</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Australian State *"
              value={state}
              onChange={(e) => setState(e.target.value)}
              options={australianStates}
            />

            <Input
              label="REGO Number *"
              placeholder="e.g., ABC123"
              value={rego}
              onChange={(e) => setRego(e.target.value.toUpperCase())}
              maxLength={10}
            />
          </div>

          <Button
            type="button"
            onClick={handleRegoLookup}
            isLoading={isSearching}
            disabled={!rego.trim() || !state}
            className="w-full"
          >
            Lookup Vehicle Details
          </Button>
        </div>
      )}

      {/* VIN Method */}
      {method === 'vin' && !vehicleData && (
        <div className="card space-y-4">
          <h3 className="text-lg font-semibold">Enter VIN Number</h3>
          
          <Input
            label="VIN Number *"
            placeholder="17-character VIN (e.g., 1HGBH41JXMN109186)"
            value={vin}
            onChange={(e) => setVin(e.target.value.toUpperCase())}
            maxLength={17}
          />

          <Button
            type="button"
            onClick={handleVINLookup}
            isLoading={isSearching}
            disabled={!vin.trim() || vin.length !== 17}
            className="w-full"
          >
            Lookup Vehicle Details
          </Button>
        </div>
      )}

      {/* Manual Entry */}
      {method === 'manual' && !vehicleData && (
        <div className="card space-y-4">
          <h3 className="text-lg font-semibold">Enter Vehicle Details</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Year *"
              type="number"
              value={manualVehicle.year}
              onChange={(e) => setManualVehicle({ ...manualVehicle, year: parseInt(e.target.value) })}
              min="1900"
              max={new Date().getFullYear() + 1}
            />

            <Select
              label="Make *"
              value={manualVehicle.make}
              onChange={(e) => setManualVehicle({ ...manualVehicle, make: e.target.value })}
              options={makes.map(m => ({ value: m, label: m }))}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Model *"
              value={manualVehicle.model}
              onChange={(e) => setManualVehicle({ ...manualVehicle, model: e.target.value })}
            />

            <Select
              label="Body Type *"
              value={manualVehicle.bodyType}
              onChange={(e) => setManualVehicle({ ...manualVehicle, bodyType: e.target.value })}
              options={bodyTypes.map(t => ({ value: t, label: t }))}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Engine Type *"
              value={manualVehicle.engineType}
              onChange={(e) => setManualVehicle({ ...manualVehicle, engineType: e.target.value })}
              options={engineTypes.map(t => ({ value: t, label: t }))}
            />

            <Select
              label="Transmission Type *"
              value={manualVehicle.transmissionType}
              onChange={(e) => setManualVehicle({ ...manualVehicle, transmissionType: e.target.value })}
              options={transmissionTypes.map(t => ({ value: t, label: t }))}
            />
          </div>

          <Input
            label="Engine Code (Optional)"
            value={manualVehicle.engineCode}
            onChange={(e) => setManualVehicle({ ...manualVehicle, engineCode: e.target.value })}
            placeholder="e.g., 2GR-FE"
          />

          <Button
            type="button"
            onClick={handleManualSubmit}
            disabled={
              !manualVehicle.year ||
              !manualVehicle.make ||
              !manualVehicle.model ||
              !manualVehicle.engineType ||
              !manualVehicle.bodyType ||
              !manualVehicle.transmissionType
            }
            className="w-full"
          >
            Confirm Vehicle Details
          </Button>
        </div>
      )}

      {/* Vehicle Details Display */}
      {vehicleData && (
        <div className="card border-green-500 bg-green-50">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold text-green-900 mb-2">Vehicle Identified</h3>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Year:</span> {vehicleData.year}</p>
                <p><span className="font-medium">Make:</span> {vehicleData.make}</p>
                <p><span className="font-medium">Model:</span> {vehicleData.model}</p>
                {vehicleData.vin && <p><span className="font-medium">VIN:</span> {vehicleData.vin}</p>}
                {vehicleData.rego && <p><span className="font-medium">REGO:</span> {vehicleData.rego} ({vehicleData.state})</p>}
                <p><span className="font-medium">Engine:</span> {vehicleData.engineType} - {vehicleData.engineCode}</p>
                <p><span className="font-medium">Body:</span> {vehicleData.bodyType}</p>
                <p><span className="font-medium">Transmission:</span> {vehicleData.transmissionType}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setVehicleData(null);
                setMethod('rego');
                setRego('');
                setVin('');
              }}
              className="text-sm text-red-600 hover:underline"
            >
              Change Vehicle
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
