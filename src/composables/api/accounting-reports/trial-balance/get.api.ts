import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

export interface ITrialBalanceData {
  _id: string
  coa_number: string
  coa_name: string
  opening_balance: number
  debit: number
  credit: number
  ending_balance: number
}

export interface IResponse {
  data: ITrialBalanceData[]
  pagination: IPagination
}

// Use a shared controller that can be replaced
let controller: AbortController | null = null;

export const getTrialBalancesApi = async (query?: IQuery): Promise<IResponse> => {
  // Abort the previous request if it exists
  if (controller) {
    controller.abort();
  }

  // Create a new AbortController for this request
  controller = new AbortController();
  const response = await apiRequest.get('/v1/accounting-reports/trial-balance', {
    params: {
      search: query?.search,
      page: query?.page || 1,
      page_size: 999999999,
      sort: query?.sort || '-_id',
    },
    signal: controller.signal,
  });

  return response.data;
};
