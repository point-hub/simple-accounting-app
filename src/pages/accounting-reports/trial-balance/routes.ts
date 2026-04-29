export default {
  path: '/accounting-reports/trial-balance',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['trial-balance:module'] },
    },
  ],
};
