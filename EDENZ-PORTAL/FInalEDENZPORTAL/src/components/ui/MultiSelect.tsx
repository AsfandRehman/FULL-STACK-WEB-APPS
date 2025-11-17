'use client';

import Select from 'react-select';

type OptionType = {
  value: string;
  label: string;
};

interface MultiSelectProps {
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}

export function MultiSelect({ options, selected, onChange, placeholder }: MultiSelectProps) {
  const formattedOptions: OptionType[] = options.map((o) => ({
    value: o,
    label: o,
  }));

  const selectedOptions = formattedOptions.filter((opt) => selected.includes(opt.value));

  return (
    <Select
      isMulti
      options={formattedOptions}
      value={selectedOptions}
      placeholder={placeholder || 'Select...'}
      className="text-sm"
      classNamePrefix="react-select"
      onChange={(selectedOptions) =>
        onChange(selectedOptions.map((option) => option.value))
      }
    />
  );
}
