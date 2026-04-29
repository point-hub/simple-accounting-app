import type { IForm } from '@/pages/chart-of-accounts/import/form';
import { apiRequest } from '@/utils/api';

export interface IResponse {
  inserted_id: string
}

export const importChartOfAccountApi = async (data: IForm): Promise<IResponse> => {
  const formData = new FormData();
  formData.append('file', data.file as Blob);

  const response = await apiRequest.post(
    '/v1/chart-of-accounts/import',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  );

  return response.data;
};
