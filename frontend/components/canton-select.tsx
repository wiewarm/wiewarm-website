import { AutoSubmitSelect } from '@/components/auto-submit-select';

export function CantonSelect({ cantons, value }: { cantons: string[]; value: string }) {
  return <AutoSubmitSelect
    name="kanton"
    aria-label="Kanton"
    className="canton-filter"
    defaultValue={value}
    options={[{ value: '', label: 'Alle Kantone' }, ...cantons.map((canton) => ({ value: canton, label: canton }))]}
  />;
}
