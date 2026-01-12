
import { Company } from '../types';

const STORAGE_KEY = 'brand_discounts_data_v1';

export const saveToStorage = (data: Company[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Error saving to storage', e);
  }
};

export const loadFromStorage = (): Company[] | null => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (e) {
    console.error('Error loading from storage', e);
    return null;
  }
};
