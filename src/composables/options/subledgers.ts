import { watchDebounced } from '@vueuse/core';
import { computed, ref } from 'vue';

import { getSubledgersApi, type ISubledgerData } from '../api/journals/subledger.api';

export function useSubledgerOptions() {
  const subledgers = ref<ISubledgerData[]>([]);
  const searchSubledger = ref<string | undefined>();
  const isLoading = ref(false);

  const options = computed(() =>
    subledgers.value.map((subledger) => ({
      label: subledger.subledger,
      value: subledger.subledger,
    })),
  );

  // controller is scoped to THIS composable instance
  let controller: AbortController | null = null;

  const getSubledgers = async (search?: string) => {
    // Abort the previous request if it exists
    if (controller) {
      controller.abort();
    }

    // Create a new AbortController for this request
    controller = new AbortController();

    isLoading.value = true;
    const response = await getSubledgersApi({
      search: {
        coa_number: search,
      },
      sort: '',
      page: 1,
      page_size: 99999999999,
    });

    subledgers.value = response.data ?? [];
    isLoading.value = false;
  };

  watchDebounced(
    searchSubledger,
    async (val) => {
      await getSubledgers(val);
    },
    { debounce: 500, maxWait: 1000 },
  );

  return {
    subledgers,
    options,
    isLoading,
    searchSubledger,
    getSubledgers,
  };
}
