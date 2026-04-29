import type { IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

export interface IBalance {
  coa_number: string
  coa_name: string
  balance: number
}

export interface IProfitAndLossData {
  operating_incomes: IBalance[]
  non_operating_incomes: IBalance[]
  cost_of_sales: IBalance[]
  operating_expenses: IBalance[]
  non_operating_expenses: IBalance[]
  factory_overhead_costs: IBalance[]
  total_operating_income: number
  total_non_operating_income: number
  total_cost_of_sales: number
  total_operating_expense: number
  total_non_operating_expense: number
  total_factory_overhead_cost: number
  gross_profit: number
  operating_profit: number
  net_profit: number
}

// Use a shared controller that can be replaced
let controller: AbortController | null = null;

export const getProfitAndLossApi = async (query?: IQuery): Promise<IProfitAndLossData> => {
  // Abort the previous request if it exists
  if (controller) {
    controller.abort();
  }

  // Create a new AbortController for this request
  controller = new AbortController();
  const response = await apiRequest.get('/v1/accounting-reports/profit-and-loss', {
    params: {
      search: query?.search,
      page: query?.page || 1,
      page_size: 99999999,
      sort: 'coa_number',
    },
    signal: controller.signal,
  });

  return response.data;
};
