import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

export interface IJournalData {
  _id: string
  date: string
  form_number: string
  coa_number: string
  coa_name: string
  subledger: string
  description: string
  debit: number
  credit: number
  created_at: Date
  created_by_id: string
}

export interface IResponse {
  data: IJournalData[]
  pagination: IPagination
}

// Use a shared controller that can be replaced
let controller: AbortController | null = null;

export const getJournalsApi = async (query?: IQuery): Promise<IResponse> => {
  // Abort the previous request if it exists
  if (controller) {
    controller.abort();
  }

  // Create a new AbortController for this request
  controller = new AbortController();
  const response = await apiRequest.get('/v1/journals', {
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
