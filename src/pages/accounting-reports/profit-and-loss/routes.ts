export default {
  path: '/accounting-reports/profit-and-loss',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['profit-and-loss:module'] },
    },
  ],
};
