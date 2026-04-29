import { apiRequest } from '@/utils/api';

export interface IResponse {
  inserted_id: string
}

export const createJournalApi = async (data: unknown): Promise<IResponse> => {
  const response = await apiRequest.post('/v1/journals', data);

  return response.data;
};
