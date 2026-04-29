import { reactive } from 'vue';

export interface IForm {
  file?: File
}

export interface IFormError {
  file: string[]
}

export function useForm() {
  const defaultForm: IForm = {
    file: undefined,
  };

  const defaultFormError: IFormError = {
    file: [],
  };

  const data = reactive<IForm>(defaultForm);
  const errors = reactive<IFormError>(defaultFormError);

  const reset = () => {
    Object.assign(data, defaultForm);
    Object.assign(errors, defaultFormError);
  };

  return { data, errors, reset };
}
