import { apiRequest } from '@/utils/api';

export interface IResponse {
  inserted_id: string
}

export const createTrialBalanceApi = async (data: unknown): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/trial-balances', data);

  return response.data;
};
