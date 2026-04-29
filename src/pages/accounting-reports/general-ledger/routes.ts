export default {
  path: '/accounting-reports/general-ledger',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['general-ledger:module'] },
    },
  ],
};
