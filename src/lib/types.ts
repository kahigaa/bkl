export interface Ingredient {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitCost: number;
  costUnit: string;
}

export interface LogEntry {
  id: string;
  pastryType: string;
  date: string;
  ingredients: Ingredient[];
  totalCost: number;
}

export interface PastryTemplate {
  id: string;
  pastryType: string;
  ingredients: Pick<Ingredient, 'name' | 'unit' | 'costUnit'>[];
}

// AI Flow Types
export interface SuggestIngredientsInput {
  pastryType: string;
}

export interface SuggestIngredientsOutput {
  ingredients: string[];
}
