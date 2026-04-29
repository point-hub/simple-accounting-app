import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

export interface ISubledgerData {
  _id: string
  date: string
  form_number: string
  coa_number: string
  coa_name: string
  type: string
  category: string
  number: string
  name: string
  description: string
  debit: number
  credit: number
  balance: number
  created_at: Date
  created_by_id: string
}

export interface IResponse {
  data: ISubledgerData[]
  opening_balance: number
  pagination: IPagination
}

// Use a shared controller that can be replaced
let controller: AbortController | null = null;

export const getSubledgersApi = async (query?: IQuery): Promise<IResponse> => {
  // Abort the previous request if it exists
  if (controller) {
    controller.abort();
  }

  // Create a new AbortController for this request
  controller = new AbortController();
  const response = await apiRequest.get('/v1/accounting-reports/subledger', {
    params: {
      search: query?.search,
      page: query?.page || 1,
      page_size: query?.page_size || 10,
      sort: query?.sort || '-_id',
    },
    signal: controller.signal,
  });

  return response.data;
};
