import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
  }).format(amount);
}

const conversionRates: { [key: string]: number } = {
  g: 1,
  kg: 1000,
  ml: 1,
  l: 1000,
  pcs: 1,
  tsp: 1,
};

const unitTypes: { [key: string]: string } = {
  g: 'mass',
  kg: 'mass',
  ml: 'volume',
  l: 'volume',
  pcs: 'count',
  tsp: 'count',
}

export function convertUnits(quantity: number, fromUnit: string, toUnit: string): number | null {
  if (unitTypes[fromUnit] !== unitTypes[toUnit]) {
    return null; // Incompatible unit types
  }
  const fromRate = conversionRates[fromUnit];
  const toRate = conversionRates[toUnit];
  if (fromRate && toRate) {
    return quantity * (fromRate / toRate);
  }
  return null; // Should not happen if units are valid
}

export function calculateIngredientCost(quantity: number, unit: string, unitCost: number, costUnit: string): number {
    if (unit === costUnit) {
        return quantity * unitCost;
    }

    const convertedQuantity = convertUnits(quantity, unit, costUnit);

    if (convertedQuantity !== null) {
        return convertedQuantity * unitCost;
    }

    // Fallback if units are not convertible (e.g. g to pcs), assume no conversion is possible.
    // A more advanced system might have density lookups, but this is a safe fallback.
    return 0;
}