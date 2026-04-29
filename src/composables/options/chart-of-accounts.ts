import { watchDebounced } from '@vueuse/core';
import { computed, onMounted, ref } from 'vue';

import { getChartOfAccountsApi, type IChartOfAccountData } from '../api/chart-of-accounts/get.api';

export function useChartOfAccountOptions() {
  const chartOfAccounts = ref<IChartOfAccountData[]>([]);
  const searchChartOfAccount = ref<string | undefined>();
  const isLoading = ref(false);

  const options = computed(() =>
    chartOfAccounts.value.map((chartOfAccount) => ({
      label: `${chartOfAccount.number} ${chartOfAccount.name}`,
      value: chartOfAccount.number,
      type: chartOfAccount.type,
      category: chartOfAccount.category,
    })),
  );

  // controller is scoped to THIS composable instance
  let controller: AbortController | null = null;

  const getChartOfAccounts = async (search?: string) => {
    // Abort the previous request if it exists
    if (controller) {
      controller.abort();
    }

    // Create a new AbortController for this request
    controller = new AbortController();

    isLoading.value = true;
    const response = await getChartOfAccountsApi({
      search: {
        all: search,
      },
      sort: 'number',
      page: 1,
      page_size: 100,
    });

    chartOfAccounts.value = response.data ?? [];
    isLoading.value = false;
  };

  watchDebounced(
    searchChartOfAccount,
    async (val) => {
      await getChartOfAccounts(val);
    },
    { debounce: 500, maxWait: 1000 },
  );

  onMounted(() => {
    getChartOfAccounts();
  });

  return {
    chartOfAccounts,
    options,
    isLoading,
    searchChartOfAccount,
    getChartOfAccounts,
  };
}
