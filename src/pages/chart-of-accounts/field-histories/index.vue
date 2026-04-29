<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findChartOfAccountApi } from '@/composables/api/chart-of-accounts/find-by-id.api';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const chartOfAccount = ref();

onMounted(async () => {
  const response = await findChartOfAccountApi(route.params.id as string);

  chartOfAccount.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :chart_of_account_identifier="`${chartOfAccount?.code} - ${chartOfAccount?.name}`" />
    <card-table />
  </div>
</template>
