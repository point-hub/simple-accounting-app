import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

export interface IGeneralLedgerData {
  _id: string
  date: string
  form_number: string
  coa_number: string
  coa_name: string
  type: string
  category: string
  number: string
  name: string
  subledger: string
  description: string
  debit: number
  credit: number
  balance: number
  created_at: Date
  created_by_id: string
}

export interface IResponse {
  data: IGeneralLedgerData[]
  opening_balance: number
  pagination: IPagination
}

// Use a shared controller that can be replaced
let controller: AbortController | null = null;

export const getGeneralLedgersApi = async (query?: IQuery): Promise<IResponse> => {
  // Abort the previous request if it exists
  if (controller) {
    controller.abort();
  }

  // Create a new AbortController for this request
  controller = new AbortController();
  const response = await apiRequest.get('/v1/accounting-reports/general-ledger', {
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
