<script setup lang="ts">
import { watchDebounced } from '@vueuse/core';
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import BaseDateRangePicker from '@/components/base-date-range-picker.vue';
import TableSettingModal from '@/components/table-setting-modal.vue';
import { getProfitAndLossApi, type IProfitAndLossData } from '@/composables/api/accounting-reports/profit-and-loss/get.api';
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
  sort,
  sortObjectToString,
  pagination,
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
    coa_number: 0,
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

/**
 * Reactive references for:
 * - profitAndLosss data retrieved from API
 * - loading state
 * - control flags to prevent unnecessary watcher triggers
 */
const profitAndLosss = ref<IProfitAndLossData>();
const isInitialSetup = ref(true);
const isLoading = ref(false);

/**
 * Reset pagination to first page and fetch data accordingly.
 */
const resetPageAndFetch = async () => {
  pagination.page = 1;
  await updateQueryParams({ page: 1 });
  await getProfitAndLoss();
};

/**
 * Fetch data from API based on current filters, sorting, and pagination.
 * Manages loading state and error handling with user notifications.
 * @param page - Current page subledger to fetch (default 1)
 */
const getProfitAndLoss = async (page = 1) => {
  try {
    isLoading.value = true;
    const response = await getProfitAndLossApi({
      search: filter,
      sort: sortObjectToString(sort),
      page,
      page_size: pagination.page_size,
    });
    profitAndLosss.value = response as unknown as IProfitAndLossData;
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
  await getProfitAndLoss(pagination.page);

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
  <base-card title="Profit & Loss">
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
            <th class="w-1 whitespace-nowrap">Coa Number</th>
            <th class="">Coa Name</th>
            <th class="text-right w-1 whitespace-nowrap">Balance</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <th colspan="3" class="bg-slate-200 dark:bg-slate-700">Operating Income</th>
          </tr>
          <template v-if="!isLoading && profitAndLosss">
            <tr v-for="(profitAndLoss, index) in profitAndLosss.operating_incomes" :key="index">
              <td>{{ profitAndLoss.coa_number }}</td>
              <td>{{ profitAndLoss.coa_name }}</td>
              <td class="text-right">{{ formatAccountingNumber(profitAndLoss.balance, 2) }}</td>
            </tr>
          </template>
          <tr>
            <td colspan="2" class="text-right font-bold uppercase">Total Operating Income</td>
            <td class="text-right font-bold">{{ formatAccountingNumber(profitAndLosss?.total_operating_income, 2) }}</td>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr>
            <th colspan="3" class="bg-slate-200 dark:bg-slate-700">Cost of Sales</th>
          </tr>
          <template v-if="!isLoading && profitAndLosss">
            <tr v-for="(profitAndLoss, index) in profitAndLosss.cost_of_sales" :key="index">
              <td>{{ profitAndLoss.coa_number }}</td>
              <td>{{ profitAndLoss.coa_name }}</td>
              <td class="text-right">{{ formatAccountingNumber(profitAndLoss.balance, 2) }}</td>
            </tr>
            <tr>
              <td colspan="2" class="text-right font-bold uppercase">Total Cost of Sales</td>
              <td class="text-right font-bold">{{ formatAccountingNumber(profitAndLosss.total_cost_of_sales, 2) }}</td>
            </tr>
          </template>

          <tr>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr>
            <th colspan="3" class="bg-slate-200 dark:bg-slate-700">Factory Overhead Cost</th>
          </tr>
          <template v-if="!isLoading && profitAndLosss">
            <tr v-for="(profitAndLoss, index) in profitAndLosss.factory_overhead_costs" :key="index">
              <td>{{ profitAndLoss.coa_number }}</td>
              <td>{{ profitAndLoss.coa_name }}</td>
              <td class="text-right">{{ formatAccountingNumber(profitAndLoss.balance, 2) }}</td>
            </tr>
            <tr>
              <td colspan="2" class="text-right font-bold uppercase">Total Factory Overhead Cost</td>
              <td class="text-right font-bold">{{ formatAccountingNumber(profitAndLosss.total_factory_overhead_cost, 2) }}</td>
            </tr>
          </template>

          <tr>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr>
            <th colspan="2" class="bg-slate-200 dark:bg-slate-700 text-right text-xl font-extrabold">Gross Profit</th>
            <th class="bg-slate-200 dark:bg-slate-700 text-right text-xl font-extrabold">{{ formatAccountingNumber(profitAndLosss?.gross_profit, 2) }}</th>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr>
            <th colspan="3" class="bg-slate-200 dark:bg-slate-700">Operating Expense</th>
          </tr>
          <template v-if="!isLoading && profitAndLosss">
            <tr v-for="(profitAndLoss, index) in profitAndLosss.operating_expenses" :key="index">
              <td>{{ profitAndLoss.coa_number }}</td>
              <td>{{ profitAndLoss.coa_name }}</td>
              <td class="text-right">{{ formatAccountingNumber(profitAndLoss.balance, 2) }}</td>
            </tr>
            <tr>
              <td colspan="2" class="text-right font-bold uppercase">Total Operating Expense</td>
              <td class="text-right font-bold">{{ formatAccountingNumber(profitAndLosss.total_operating_expense, 2) }}</td>
            </tr>
          </template>

          <tr>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr>
            <th colspan="2" class="bg-slate-200 dark:bg-slate-700 text-right text-xl font-extrabold">Operating Profit</th>
            <th class="bg-slate-200 dark:bg-slate-700 text-right text-xl font-extrabold">{{ formatAccountingNumber(profitAndLosss?.operating_profit, 2) }}</th>
          </tr>

          <tr>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr>
            <th colspan="3" class="bg-slate-200 dark:bg-slate-700">Non-Operating Income</th>
          </tr>
          <template v-if="!isLoading && profitAndLosss">
            <tr v-for="(profitAndLoss, index) in profitAndLosss.non_operating_incomes" :key="index">
              <td>{{ profitAndLoss.coa_number }}</td>
              <td>{{ profitAndLoss.coa_name }}</td>
              <td class="text-right">{{ formatAccountingNumber(profitAndLoss.balance, 2) }}</td>
            </tr>
            <tr>
              <td colspan="2" class="text-right font-bold uppercase">Total Non-Operating Income</td>
              <td class="text-right font-bold">{{ formatAccountingNumber(profitAndLosss.total_non_operating_income, 2) }}</td>
            </tr>
          </template>

          <tr>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr>
            <th colspan="3" class="bg-slate-200 dark:bg-slate-700">Non-Operating Expense</th>
          </tr>
          <template v-if="!isLoading && profitAndLosss">
            <tr v-for="(profitAndLoss, index) in profitAndLosss.non_operating_expenses" :key="index">
              <td>{{ profitAndLoss.coa_number }}</td>
              <td>{{ profitAndLoss.coa_name }}</td>
              <td class="text-right">{{ formatAccountingNumber(profitAndLoss.balance, 2) }}</td>
            </tr>
            <tr>
              <td colspan="2" class="text-right font-bold uppercase">Total Non-Operating Expense</td>
              <td class="text-right font-bold">{{ formatAccountingNumber(profitAndLosss.total_non_operating_expense, 2) }}</td>
            </tr>
          </template>

          <tr>
            <td></td>
            <td></td>
            <td></td>
          </tr>

          <tr>
            <th colspan="2" class="bg-slate-200 dark:bg-slate-700 text-right text-xl font-extrabold">Net Profit</th>
            <th class="bg-slate-200 dark:bg-slate-700 text-right text-xl font-extrabold">{{ formatAccountingNumber(profitAndLosss?.net_profit, 2) }}</th>
          </tr>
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
