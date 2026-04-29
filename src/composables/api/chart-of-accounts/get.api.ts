import type { IPagination, IQuery } from '@/types';
import { apiRequest } from '@/utils/api';

export interface IChartOfAccountData {
  _id: string
  type: string
  category: string
  number: string
  name: string
  created_at: Date
  created_by_id: string
}

export interface IResponse {
  data: IChartOfAccountData[]
  pagination: IPagination
}

// Use a shared controller that can be replaced
let controller: AbortController | null = null;

export const getChartOfAccountsApi = async (query?: IQuery): Promise<IResponse> => {
  // Abort the previous request if it exists
  if (controller) {
    controller.abort();
  }

  // Create a new AbortController for this request
  controller = new AbortController();
  const response = await apiRequest.get('/v1/chart-of-accounts', {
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
