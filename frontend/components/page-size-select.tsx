import { AutoSubmitSelect } from '@/components/auto-submit-select';
import type { TemperatureQuery } from '@/lib/temperature-query';

const options = [
  { value: '10', label: '10' },
  { value: '25', label: '25' },
  { value: '50', label: '50' },
  { value: 'all', label: 'Alle' },
];

export function PageSizeSelect({ pageSize }: { pageSize: TemperatureQuery['pageSize'] }) {
  return <AutoSubmitSelect id="page-size" name="pageSize" className="page-size-select" defaultValue={String(pageSize)} options={options} />;
}
