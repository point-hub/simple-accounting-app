<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import TableSettingModal from '@/components/table-setting-modal.vue';
import { getBalanceSheetsApi, type IBalanceSheetData } from '@/composables/api/accounting-reports/balance-sheet/get.api';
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
  pageSize,
  pageSizeOptions,
} = useTableSetting({
  columns: {
    coa_number: { label: 'COA Number', isVisible: true, isSelectable: false },
    coa_name: { label: 'COA Name', isVisible: true, isSelectable: false },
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
    coa_number: '',
    coa_name: '',
    balance: '',
  },
  initialSortKeys: {
    coa_number: 0,
    coa_name: 0,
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
 * - balanceSheets data retrieved from API
 * - loading state
 * - control flags to prevent unnecessary watcher triggers
 */
const balanceSheets = ref<{
  asset: IBalanceSheetData[]
  liability: IBalanceSheetData[]
  equity: IBalanceSheetData[]
  total_asset: number
  total_liability: number
  total_equity: number
}>();
const isInitialSetup = ref(true);
const isLoading = ref(false);

/**
 * Reset pagination to first page and fetch data accordingly.
 */
const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getBalanceSheets();
};

/**
 * Fetch data from API based on current filters, sorting, and pagination.
 * Manages loading state and error handling with user notifications.
 * @param page - Current page subledger to fetch (default 1)
 */
const getBalanceSheets = async (page = 1) => {
  try {
    isLoading.value = true;
    const response = await getBalanceSheetsApi({
      search: filter,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    balanceSheets.value = response;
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
  await getBalanceSheets(pagination.page);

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
</script>

<template>
  <base-card title="Balance Sheet">
    <div class="flex flex-col lg:flex-row gap-2 items-center justify-between mb-8">
      <div class="flex-1 w-full flex flex-col gap-2">
        <base-datepicker
          label="Date"
          v-model="filter['date']"
          placeholder="Search..."
          :readonly="isLoading"
        />
      </div>
    </div>
  </base-card>

  <div class="flex gap-2">
    <div class="flex flex-1 flex-col gap-2">
      <base-card title="Asset">
        <div class="flex flex-col gap-4">
          <base-table>
            <thead>
              <tr>
                <th class="whitespace-nowrap">Coa Number</th>
                <th class="whitespace-nowrap">Coa Name</th>
                <th class="text-right">Balance</th>
              </tr>
            </thead>

            <tbody>
              <template v-if="!isLoading && balanceSheets">
                <tr v-for="(balanceSheet, index) in balanceSheets.asset" :key="index">
                  <td v-if="columns['coa_number']?.isVisible">{{ balanceSheet.coa_number }}</td>
                  <td v-if="columns['coa_name']?.isVisible">{{ balanceSheet.coa_name }}</td>
                  <td class="text-right" v-if="columns['balance']?.isVisible">{{ formatAccountingNumber(balanceSheet.balance, 2) }}</td>
                </tr>
                <tr>
                  <td></td>
                  <td class="text-right font-bold uppercase">Total Asset</td>
                  <td class="text-right font-bold">{{ formatAccountingNumber(balanceSheets.total_asset, 2) }}</td>
                </tr>
              </template>
            </tbody>
          </base-table>
        </div>
      </base-card>
    </div>
    <div class="flex flex-1 flex-col gap-2">
      <base-card title="Liability">
        <div class="flex flex-col gap-4">
          <base-table>
            <thead>
              <tr>
                <th class="whitespace-nowrap">Coa Number</th>
                <th class="whitespace-nowrap">Coa Name</th>
                <th class="text-right">Balance</th>
              </tr>
            </thead>

            <tbody>
              <template v-if="!isLoading && balanceSheets">
                <tr v-for="(balanceSheet, index) in balanceSheets.liability" :key="index">
                  <td v-if="columns['coa_number']?.isVisible">{{ balanceSheet.coa_number }}</td>
                  <td v-if="columns['coa_name']?.isVisible">{{ balanceSheet.coa_name }}</td>
                  <td class="text-right" v-if="columns['balance']?.isVisible">{{ formatAccountingNumber(balanceSheet.balance, 2) }}</td>
                </tr>
                <tr>
                  <td></td>
                  <td class="text-right font-bold uppercase">Total Liability</td>
                  <td class="text-right font-bold">{{ formatAccountingNumber(balanceSheets.total_liability, 2) }}</td>
                </tr>
              </template>
            </tbody>
          </base-table>
        </div>
      </base-card>
      <base-card title="Equity">
        <div class="flex flex-col gap-4">
          <base-table>
            <thead>
              <tr>
                <th class="whitespace-nowrap">Coa Number</th>
                <th class="whitespace-nowrap">Coa Name</th>
                <th class="text-right">Balance</th>
              </tr>
            </thead>

            <tbody>
              <template v-if="!isLoading && balanceSheets">
                <tr v-for="(balanceSheet, index) in balanceSheets.equity" :key="index">
                  <td v-if="columns['coa_number']?.isVisible">{{ balanceSheet.coa_number }}</td>
                  <td v-if="columns['coa_name']?.isVisible">{{ balanceSheet.coa_name }}</td>
                  <td class="text-right" v-if="columns['balance']?.isVisible">{{ formatAccountingNumber(balanceSheet.balance, 2) }}</td>
                </tr>
                <tr>
                  <td></td>
                  <td class="text-right font-bold uppercase">Total Equity</td>
                  <td class="text-right font-bold">{{ formatAccountingNumber(balanceSheets.total_equity, 2) }}</td>
                </tr>
              </template>
            </tbody>
          </base-table>
        </div>
      </base-card>
    </div>
  </div>

  <base-card title="summary">
    <base-table>
      <thead>
        <tr>
          <th class="w-50% text-right">Total Asset</th>
          <th class="w-50% text-right">Total Liability + Equity</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="text-right">{{ formatAccountingNumber(balanceSheets?.total_asset, 2) }}</td>
          <td class="text-right">{{ formatAccountingNumber(Number(balanceSheets?.total_liability) + Number(balanceSheets?.total_equity), 2) }}</td>
        </tr>
      </tbody>
    </base-table>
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
