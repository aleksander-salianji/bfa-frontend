export interface Option { id: string; name: string; }

export const CATEGORIES: Option[] = [
  { id: 'fustane', name: 'Fustane' },
  { id: 'bluza', name: 'Bluza & këmisha' },
  { id: 'triko', name: 'Triko & duksa' },
  { id: 'xhaketa', name: 'Xhaketa & pallto' },
  { id: 'pantallona', name: 'Pantallona & funde' },
  { id: 'kostume', name: 'Kostume' },
];

export const GENDERS: Option[] = [
  { id: 'femra', name: 'Femra' },
  { id: 'meshkuj', name: 'Meshkuj' },
  { id: 'unisex', name: 'Unisex' },
];

export const optionName = (list: Option[], id: string) => list.find((o) => o.id === id)?.name ?? id;