import { apiRequest } from '@/utils/api';

export interface IResponse {
  inserted_id: string
}

export const createGeneralLedgerApi = async (data: unknown): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/general-ledgers', data);

  return response.data;
};
