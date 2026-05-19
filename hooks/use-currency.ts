'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type CurrencyCode = 'NGN' | 'USD' | 'GBP' | 'EUR' | 'CAD' | 'AUD';

export interface Currency {
  code: CurrencyCode;
  symbol: string;
  name: string;
  /** How many units of this currency equal 1 NGN */
  rate: number;
}

// Approximate rates relative to NGN — update periodically or integrate a live-rates API
export const CURRENCIES: Currency[] = [
  { code: 'NGN', symbol: '₦',   name: 'Nigerian Naira',    rate: 1         },
  { code: 'USD', symbol: '$',   name: 'US Dollar',          rate: 1 / 1620  },
  { code: 'GBP', symbol: '£',   name: 'British Pound',      rate: 1 / 2050  },
  { code: 'EUR', symbol: '€',   name: 'Euro',               rate: 1 / 1750  },
  { code: 'CAD', symbol: 'CA$', name: 'Canadian Dollar',    rate: 1 / 1180  },
  { code: 'AUD', symbol: 'A$',  name: 'Australian Dollar',  rate: 1 / 1040  },
];

interface CurrencyState {
  selectedCode: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  getCurrency: () => Currency;
  convert: (ngnAmount: number) => number;
  format: (ngnAmount: number) => string;
}

export const useCurrencyStore = create<CurrencyState>()(
  persist(
    (set, get) => ({
      selectedCode: 'NGN',

      setCurrency: (code) => set({ selectedCode: code }),

      getCurrency: () =>
        CURRENCIES.find((c) => c.code === get().selectedCode) ?? CURRENCIES[0],

      convert: (ngnAmount) => {
        const { rate } = get().getCurrency();
        return ngnAmount * rate;
      },

      format: (ngnAmount) => {
        const currency = get().getCurrency();
        const value = ngnAmount * currency.rate;
        const decimals = currency.code === 'NGN' ? 0 : 2;
        const formatted = new Intl.NumberFormat('en', {
          minimumFractionDigits: decimals,
          maximumFractionDigits: decimals,
        }).format(value);
        return `${currency.symbol}${formatted}`;
      },
    }),
    { name: 'wbe-currency' }
  )
);
