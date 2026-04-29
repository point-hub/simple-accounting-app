export default {
  path: '/accounting-reports/subledger',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['subledger:module'] },
    },
  ],
};
