import { apiRequest } from '@/utils/api';

export interface IResponse {
  inserted_id: string
}

export const createBalanceSheetApi = async (data: unknown): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/balance-sheets', data);

  return response.data;
};
