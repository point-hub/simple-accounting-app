import { apiRequest } from '@/utils/api';

export interface IResponse {
  inserted_id: string
}

export const createChartOfAccountApi = async (data: unknown): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/chart-of-accounts', data);

  return response.data;
};
