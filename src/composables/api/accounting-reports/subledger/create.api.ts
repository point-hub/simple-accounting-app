import { apiRequest } from '@/utils/api';

export interface IResponse {
  inserted_id: string
}

export const createSubledgerApi = async (data: unknown): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/subledgers', data);

  return response.data;
};
