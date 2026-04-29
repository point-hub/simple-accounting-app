<script setup lang="ts">
import { onMounted, ref } from 'vue';

import AppMenu, { type IMenu } from '@/components/app-menu.vue';

const breadcrumbs = [
  {
    name: 'Home',
    path: '/',
  },
  {
    name: 'Accounting Reports',
  },
];

const menus = ref<IMenu[]>([]);

onMounted(() => {
  menus.value.push({ name: 'General Ledger', path: '/accounting-reports/general-ledger', icon: 'i-fa7-solid:memo-pad' });
  menus.value.push({ name: 'Subledger', path: '/accounting-reports/subledger', icon: 'i-fa7-solid:list-tree' });
  menus.value.push({ name: 'Trial Balance', path: '/accounting-reports/trial-balance', icon: 'i-fa7-solid:scale-balanced' });
  menus.value.push({ name: 'Profit & Loss', path: '/accounting-reports/profit-and-loss', icon: 'i-fa7-solid:display-chart-up-circle-dollar' });
  menus.value.push({ name: 'Balance Sheet', path: '/accounting-reports/balance-sheet', icon: 'i-fa7-solid:file-spreadsheet' });
});
</script>

<template>
  <app-menu :breadcrumbs="breadcrumbs" v-model:menus="menus" />
</template>
