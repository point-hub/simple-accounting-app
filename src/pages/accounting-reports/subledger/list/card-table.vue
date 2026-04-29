<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import BaseDateRangePicker from '@/components/base-date-range-picker.vue';
import { getSubledgersApi, type ISubledgerData } from '@/composables/api/accounting-reports/subledger/get.api';
import { useChartOfAccountOptions } from '@/composables/options/chart-of-accounts';
import { useSubledgerOptions } from '@/composables/options/subledgers';
import { useQueryParams } from '@/composables/query-params';
import { useTableFilter } from '@/composables/table-filter';
import { useTableSetting } from '@/composables/table-setting';
import { toast } from '@/toast';
import { handleError } from '@/utils/api';
import { formatDate, getEndOfMonth, getStartOfMonth } from '@/utils/date';
import { formatAccountingNumber,formatNumber } from '@/utils/number';

/**
 * Setup table columns and visibility state using the useTableSetting composable.
 */
const {
  columns,
  visibleColumns,
  countVisibleColumns,
  pageSize,
  pageSizeOptions,
} = useTableSetting({
  columns: {
    date: { label: 'Date', isVisible: true, isSelectable: false },
    form_number: { label: 'Form Number', isVisible: true, isSelectable: false },
    description: { label: 'Description', isVisible: true, isSelectable: true },
    debit: { label: 'Debit', isVisible: true, isSelectable: true },
    credit: { label: 'Credit', isVisible: true, isSelectable: true },
    balance: { label: 'Balance', isVisible: true, isSelectable: true },
  },
});

/**
 * Setup filtering, sorting, and pagination state using the useTableFilter composable.
 * - initial filters for all, date, age, gender are empty
 * - initial sort keys all set to 0 (no sort)
 */
const {
  filter,
  sort,
  sortObjectToString,
  pagination,
} = useTableFilter({
  initialFilter: {
    all: '',
    date_from: getStartOfMonth(new Date()).toString(),
    date_to:  getEndOfMonth(new Date()).toString(),
    form_number: '',
    coa_number: '',
    coa_name: '',
    description: '',
    debit: '',
    credit: '',
    balance: '',
  },
  initialSortKeys: {
    date: 1,
    form_number: 0,
    coa_number: 0,
    coa_name: 0,
    description: 0,
    debit: 0,
    credit: 0,
    balance: 0,
  },
});

/**
 * Utilities for updating query parameters in the URL.
 */
const { updateQueryParams, applyQueryParams } = useQueryParams();
const route = useRoute();

/**
 * Reactive references for:
 * - subledgers data retrieved from API
 * - loading state
 * - control flags to prevent unnecessary watcher triggers
 */
const subledgers = ref<ISubledgerData[]>();
const openingBalance = ref(0);
const isInitialSetup = ref(true);
const isLoading = ref(false);

/**
 * Reset pagination to first page and fetch data accordingly.
 */
const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getSubledgers();
};

/**
 * Fetch data from API based on current filters, sorting, and pagination.
 * Manages loading state and error handling with user notifications.
 * @param page - Current page subledger to fetch (default 1)
 */
const getSubledgers = async (page = 1) => {
  try {
    isLoading.value = true;
    const response = await getSubledgersApi({
      search: filter,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    subledgers.value = response.data;
    openingBalance.value = response.opening_balance;
    Object.assign(pagination, response.pagination);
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

const chartOfAccountOptions = useChartOfAccountOptions();
const subledgerOptions = useSubledgerOptions();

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
  await getSubledgers(pagination.page);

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

watch(() => filter.coa_number, async () => {
  subledgerOptions.getSubledgers(filter.coa_number);
  filter.subledger = '';
});
</script>

<template>
  <base-card title="Subledger">
    <div class="flex flex-col lg:flex-row gap-2 items-center justify-between mb-8">
      <div class="flex-1 w-full flex flex-col gap-2">
        <base-date-range-picker
          label="Reporting Period"
          v-model:date_from="filter['date_from']"
          v-model:date_to="filter['date_to']"
          placeholder="Search..."
          :readonly="isLoading"
        />
        <base-choosen
          placeholder="Search..."
          title="Chart of Account"
          label="Chart of Account"
          :options="chartOfAccountOptions.options.value ?? []"
          v-model="filter.coa_number"
        />
        <base-choosen
          placeholder="Search..."
          title="Subledger"
          label="Subledger"
          :options="subledgerOptions.options.value ?? []"
          v-model="filter.subledger"
        />
      </div>
    </div>

    <div class="flex flex-col gap-4">
      <base-table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Form Number</th>
            <th>Description</th>
            <th class="text-right">Debit</th>
            <th class="text-right">Credit</th>
            <th class="text-right">Balance</th>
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

          <!-- Render rows of subledger data when available -->
          <template v-if="!isLoading && subledgers">
            <tr>
              <td colspan="5">OPENING BALANCE</td>
              <td class="text-right">{{ formatAccountingNumber(openingBalance, 2) }}</td>
            </tr>
            <tr v-for="(subledger, index) in subledgers" :key="index">
              <td v-if="columns['date']?.isVisible">{{ formatDate(subledger.date) }}</td>
              <td v-if="columns['form_number']?.isVisible">{{ subledger.form_number }}</td>
              <td v-if="columns['description']?.isVisible">{{ subledger.description }}</td>
              <td class="text-right" v-if="columns['debit']?.isVisible">{{ formatNumber(subledger.debit, 2) }}</td>
              <td class="text-right" v-if="columns['credit']?.isVisible">{{ formatNumber(subledger.credit, 2) }}</td>
              <td class="text-right" v-if="columns['balance']?.isVisible">{{ formatAccountingNumber(subledger.balance, 2) }}</td>
            </tr>
          </template>
        </tbody>
      </base-table>
    </div>
  </base-card>
</template>

<style scoped lang="postcss"></style>
