'use client';

import { useRef } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export type SelectOption = { value: string; label: string };

// Base UI items need a non-empty value; '' (e.g. "all cantons") is mapped to this key internally.
const emptyKey = '__empty__';
const toKey = (value: string) => value || emptyKey;

/** Library select that writes its value into the surrounding GET form and submits it on change. */
export function AutoSubmitSelect({ name, options, defaultValue, id, className, 'aria-label': ariaLabel }: {
  name: string;
  options: SelectOption[];
  defaultValue: string;
  id?: string;
  className?: string;
  'aria-label'?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const items = options.map((option) => ({ value: toKey(option.value), label: option.label }));

  return <>
    <input ref={input} type="hidden" name={name} defaultValue={defaultValue} />
    <Select
      items={items}
      defaultValue={toKey(defaultValue)}
      onValueChange={(key) => {
        if (!input.current || typeof key !== 'string') return;
        input.current.value = key === emptyKey ? '' : key;
        input.current.form?.requestSubmit();
      }}
    >
      <SelectTrigger id={id} className={className} aria-label={ariaLabel}><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start" sideOffset={6}>
        {items.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}
      </SelectContent>
    </Select>
  </>;
}
