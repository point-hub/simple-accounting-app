<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { onMounted, ref, watch, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import BaseDateRangePicker from '@/components/base-date-range-picker.vue';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { getTrialBalancesApi, type ITrialBalanceData } from '@/composables/api/accounting-reports/trial-balance/get.api';
import { useQueryParams } from '@/composables/query-params';
import { useTableFilter } from '@/composables/table-filter';
import { useTableSetting } from '@/composables/table-setting';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { formatAccountingNumber } from '@/utils/number';

/**
 * Setup table columns and visibility state using the useTableSetting composable.
 */
const {
  isOpen,
  close,
  columns,
  visibleColumns,
  countVisibleColumns,
  pageSize,
  pageSizeOptions,
  resetTableSetting,
} = useTableSetting({
  columns: {
    coa_number: { label: 'COA Number', isVisible: true, isSelectable: false },
    coa_name: { label: 'COA Name', isVisible: true, isSelectable: false },
    opening_balance: { label: 'Opening Balance', isVisible: true, isSelectable: true },
    debit: { label: 'Debit', isVisible: true, isSelectable: true },
    credit: { label: 'Credit', isVisible: true, isSelectable: true },
    ending_balance: { label: 'Ending Balance', isVisible: true, isSelectable: true },
  },
});

/**
 * Setup filtering, sorting, and pagination state using the useTableFilter composable.
 * - initial filters for all, date, age, gender are empty
 * - initial sort keys all set to 0 (no sort)
 */
const {
  filter,
  resetFilter,
  sort,
  sortObjectToString,
  pagination,
  resetPagination,
} = useTableFilter({
  initialFilter: {
    all: '',
    coa_number: '',
    coa_name: '',
    opening_balance: '',
    debit: '',
    credit: '',
    ending_balance: '',
  },
  initialSortKeys: {
    coa_number: 1,
    coa_name: 0,
    opening_balance: 0,
    debit: 0,
    credit: 0,
    ending_balance: 0,
  },
});

/**
 * Utilities for updating query parameters in the URL.
 */
const { updateQueryParams, applyQueryParams } = useQueryParams();
const route = useRoute();
const router = useRouter();

/**
 * Reactive references for:
 * - trialBalances data retrieved from API
 * - loading state
 * - control flags to prevent unnecessary watcher triggers
 */
const trialBalances = ref<ITrialBalanceData[]>();
const isInitialSetup = ref(true);
const isLoading = ref(false);

/**
 * Reset pagination to first page and fetch data accordingly.
 */
const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getTrialBalances();
};

/**
 * Fetch data from API based on current filters, sorting, and pagination.
 * Manages loading state and error handling with user notifications.
 * @param page - Current page subledger to fetch (default 1)
 */
const getTrialBalances = async (page = 1) => {
  try {
    isLoading.value = true;
    const response = await getTrialBalancesApi({
      search: filter,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    trialBalances.value = response.data;
  } catch (error) {
    const errorResponse = handleError(error);
    if (errorResponse.message) {
      toast(errorResponse.message, {
        lists: errorResponse.lists,
        color: 'danger',
      });
    }
  } finally {
    isLoading.value = false;
  }
};

/**
 * Handler to reset all filters, sorting, pagination, and table settings.
 * Clears URL query parameters and fetches default data.
 */
const onResetFilter = async () => {
  isInitialSetup.value = true;

  // Clear all query params from URL
  await router.push({ query: undefined });

  // Reset pagination, table settings, filter, and sort states
  resetPagination(pageSize.value.size);
  resetTableSetting();
  resetFilter();

  // Fetch data without any filters applied
  await getTrialBalances();

  setTimeout(() => { isInitialSetup.value = false; }, 1000);
};

/**
 * Lifecycle hook: runs when component is mounted.
 * Applies query params to state and fetches initial data.
 */
onMounted(async () => {
  isInitialSetup.value = true;

  // Set initial page size from table setting
  pagination.page_size = pageSize.value.size;

  // Apply query params from route to filter, sort, pagination, columns
  applyQueryParams({
    query: route.query,
    filter,
    sort,
    pagination,
    pageSize,
    pageSizeOptions,
    columns,
  });

  // Fetch initial data
  await getTrialBalances(pagination.page);

  setTimeout(() => { isInitialSetup.value = false; }, 1000);
});

/**
 * Watcher for filter changes with debounce to reduce API calls.
 * Resets page to 1 and fetches data on filter change.
 * Skips if flagged to prevent API calls on initial setup or manual resets.
 */
watchDebounced(filter, async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ search: filter });
    await resetPageAndFetch();
  }
}, { debounce: 500, maxWait: 1000 });

/**
 * Watcher for page size changes.
 * Updates pagination and query params, then fetches data.
 */
watch(pageSize, async () => {
  if (!isInitialSetup.value) {
    pagination.page_size = pageSize.value.size;
    await updateQueryParams({ 'page-size': pagination.page_size.toString() });
    await resetPageAndFetch();
  }
});

/**
 * Watcher for visible columns changes.
 * Updates query params to reflect visible columns.
 */
watch(visibleColumns, async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ 'columns': visibleColumns.value });
  }
});

/**
 * Watcher for sort state changes.
 * Updates query params and fetches data accordingly.
 */
watch(sort, async () => {
  if (!isInitialSetup.value) {
    await updateQueryParams({ sort: sortObjectToString(sort) });
    await resetPageAndFetch();
  }
});

const totalDebit = ref(0);
const totalCredit = ref(0);
watchEffect(() => {
  totalDebit.value = 0;
  totalCredit.value = 0;
  if (trialBalances.value) {
    for (const trialBalance of trialBalances.value) {
      totalDebit.value += trialBalance.debit;
      totalCredit.value += trialBalance.credit;
    }
  }
});
</script>

<template>
  <base-card title="Trial Balance">
    <div class="flex flex-col lg:flex-row gap-2 items-center justify-between mb-8">
      <div class="flex-1 w-full flex flex-col gap-2">
        <base-date-range-picker
          label="Reporting Period"
          v-model:date_from="filter['date_from']"
          v-model:date_to="filter['date_to']"
          placeholder="Search..."
          :readonly="isLoading"
        />
      </div>
    </div>

    <div class="flex flex-col gap-4">
      <base-table>
        <thead>
          <tr>
            <th>Coa Number</th>
            <th>Coa Name</th>
            <th class="text-right">Opening Balance</th>
            <th class="text-right">Debit</th>
            <th class="text-right">Credit</th>
            <th class="text-right">Ending Balance</th>
          </tr>
        </thead>

        <tbody>
          <!-- Loading state with loader spanning all columns -->
          <tr v-if="isLoading">
            <td :colspan="countVisibleColumns + 1">
              <p class="w-full h-32 flex items-center justify-center gap-2 text-center text-xl">
                <base-loader date="classic" sample="2" />
              </p>
            </td>
          </tr>

          <!-- Show no data found message if no trialBalances and query params exist -->
          <tr v-if="!isLoading && trialBalances?.length === 0 && route.query">
            <td :colspan="countVisibleColumns + 1">
              <div class="w-full flex-col p-10 items-center justify-center gap-2 text-center">
                <p class="text-xl">Data Not Found</p>
                <base-button @click="onResetFilter" variant="filled" color="primary" size="xs" shape="pill" class="my-2">
                  Reset Filter
                </base-button>
              </div>
            </td>
          </tr>

          <!-- Render rows of trialBalance data when available -->
          <template v-if="!isLoading && trialBalances && trialBalances.length > 0">
            <tr v-for="(trialBalance, index) in trialBalances" :key="index">
              <!-- Journal fields rendered conditionally based on column visibility -->
              <td v-if="columns['coa_number']?.isVisible">{{ trialBalance.coa_number }}</td>
              <td v-if="columns['coa_name']?.isVisible">{{ trialBalance.coa_name }}</td>
              <td class="text-right" v-if="columns['opening_balance']?.isVisible">{{ formatAccountingNumber(trialBalance.opening_balance, 2) }}</td>
              <td class="text-right" v-if="columns['debit']?.isVisible">{{ formatAccountingNumber(trialBalance.debit, 2) }}</td>
              <td class="text-right" v-if="columns['credit']?.isVisible">{{ formatAccountingNumber(trialBalance.credit, 2) }}</td>
              <td class="text-right" v-if="columns['ending_balance']?.isVisible">{{ formatAccountingNumber(trialBalance.ending_balance, 2) }}</td>
            </tr>
            <tr>
              <td></td>
              <td></td>
              <td></td>
              <td class="font-extrabold text-right">{{ formatAccountingNumber(totalDebit, 2) }}</td>
              <td class="font-extrabold text-right">{{ formatAccountingNumber(totalCredit, 2) }}</td>
              <td></td>
            </tr>
          </template>
        </tbody>
      </base-table>
    </div>
  </base-card>

  <!-- Table Setting modal -->
  <table-setting-modal
    :is-open="isOpen"
    :columns="columns"
    :page-size="pageSize"
    :page-size-options="pageSizeOptions"
    @update:close="close"
    @update:pageSize="val => { pageSize = val }"
  />
</template>

<style scoped lang="postcss"></style>
