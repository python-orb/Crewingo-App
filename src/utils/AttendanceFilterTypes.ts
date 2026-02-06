type PickerOption = {
  label: string;
  value: number | null;
};

export const monthsFilter: PickerOption[] = [
  {label: 'January', value: 1},
  {label: 'February', value: 2},
  {label: 'March', value: 3},
  {label: 'April', value: 4},
  {label: 'May', value: 5},
  {label: 'June', value: 6},
  {label: 'July', value: 7},
  {label: 'August', value: 8},
  {label: 'September', value: 9},
  {label: 'October', value: 10},
  {label: 'November', value: 11},
  {label: 'December', value: 12},
];
export const yearsFilter = Array.from({length: 11}, (_, i) => {
  const year = 2020 + i;
  return {label: String(year), value: year};
});
