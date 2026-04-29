import type { IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

export interface IBalanceSheetData {
  _id: string
  coa_number: string
  coa_name: string
  balance: number
}

export interface IResponse {
  asset: IBalanceSheetData[]
  liability: IBalanceSheetData[]
  equity: IBalanceSheetData[]
  total_asset: number
  total_liability: number
  total_equity: number
}

// Use a shared controller that can be replaced
let controller: AbortController | null = null;

export const getBalanceSheetsApi = async (query?: IQuery): Promise<IResponse> => {
  // Abort the previous request if it exists
  if (controller) {
    controller.abort();
  }

  // Create a new AbortController for this request
  controller = new AbortController();
  const response = await apiRequest.get('/v1/accounting-reports/balance-sheet', {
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
