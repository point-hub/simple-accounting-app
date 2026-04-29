import { apiRequest } from '@/utils/api';

export interface IResponse {
  inserted_id: string
}

export const createProfitAndLossApi = async (data: unknown): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/profit-and-losss', data);

  return response.data;
};
