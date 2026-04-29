<script setup lang="ts">
import { onMounted, ref } from 'vue';

import AppMenu, { type IMenu } from '@/components/app-menu.vue';

const breadcrumbs = [
  {
    name: 'Home',
    path: '/',
  },
];

const menus = ref<IMenu[]>([]);

onMounted(() => {
  menus.value.push({ name: 'Chart of Accounts', path: '/chart-of-accounts', icon: 'i-fa7-solid:books' });
  menus.value.push({ name: 'Journals', path: '/journals', icon: 'i-fa7-solid:file-invoice' });
  menus.value.push({ name: 'Accounting Reports', path: '/accounting-reports', icon: 'i-fa7-solid:file-chart-column' });
});
</script>

<template>
  <app-menu :breadcrumbs="breadcrumbs" v-model:menus="menus" />
</template>
