export default {
  path: '/accounting-reports/balance-sheet',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['balance-sheet:module'] },
    },
  ],
};
