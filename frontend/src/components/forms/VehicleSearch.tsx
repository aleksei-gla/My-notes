import { useState } from 'react';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { Search } from 'lucide-react';

interface VehicleSearchProps {
  onSelect?: (vehicle: { make: string; model: string; year: number }) => void;
}

export const VehicleSearch = ({ onSelect }: VehicleSearchProps) => {
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('');

  const handleSearch = () => {
    if (make && model && year) {
      onSelect?.({
        make,
        model,
        year: parseInt(year),
      });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <Input
        label="Make"
        placeholder="e.g., Toyota"
        value={make}
        onChange={(e) => setMake(e.target.value)}
      />
      <Input
        label="Model"
        placeholder="e.g., Camry"
        value={model}
        onChange={(e) => setModel(e.target.value)}
      />
      <Input
        label="Year"
        type="number"
        placeholder="e.g., 2020"
        value={year}
        onChange={(e) => setYear(e.target.value)}
      />
      <div className="flex items-end">
        <Button onClick={handleSearch} className="w-full">
          <Search className="w-4 h-4 mr-2" />
          Search
        </Button>
      </div>
    </div>
  );
};
