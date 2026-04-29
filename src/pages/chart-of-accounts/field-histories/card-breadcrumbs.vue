<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import AppBreadcrumb, { type IBreadcrumb } from '@/components/app-breadcrumb.vue';

const props = defineProps<{
  chart_of_account_identifier: string
}>();

const route = useRoute();

const breadcrumbs = computed<IBreadcrumb[]>(() => [
  {
    name: 'Home',
    path: '/',
  },
  {
    name: 'Chart of Accounts',
    path: '/chart-of-accounts',
  },
  {
    name: props.chart_of_account_identifier ?? String(route.params.id),
    path: `/chart-of-accounts/${route.params.id}`,
  },
  {
    name: 'Audits',
    path: `/chart-of-accounts/${route.params.id}/audits`,
  },
  {
    name: String(route.params.field),
  },
]);
</script>

<template>
  <app-breadcrumb :breadcrumbs="breadcrumbs" />
</template>
