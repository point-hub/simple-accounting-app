<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';

import { findJournalApi } from '@/composables/api/journals/find-by-id.api';

import CardBreadcrumbs from './card-breadcrumbs.vue';
import CardTable from './card-table.vue';

const route = useRoute();
const journal = ref();

onMounted(async () => {
  const response = await findJournalApi(route.params.id as string);

  journal.value = response;
});
</script>

<template>
  <div class="content-container">
    <card-breadcrumbs :journal_identifier="`${journal?.code} - ${journal?.name}`" />
    <card-table />
  </div>
</template>
