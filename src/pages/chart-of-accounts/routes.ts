export default {
  path: 'chart-of-accounts',
  children: [
    {
      path: '',
      component: () => import('./list/index.vue'),
      meta: { requiresAuth: true, permissions: ['chart-of-accounts:module'] },
    },
    {
      path: 'import',
      component: () => import('./import/index.vue'),
      meta: { requiresAuth: true, permissions: ['chart-of-accounts:module', 'chart-of-accounts:import'] },
    },
    {
      path: ':id/histories',
      component: () => import('./histories/index.vue'),
      meta: { requiresAuth: true, permissions: ['chart-of-accounts:module'] },
    },
    {
      path: ':id/audits',
      component: () => import('./audits/index.vue'),
      meta: { requiresAuth: true, permissions: ['chart-of-accounts:module', 'audit-logs:module'] },
    },
    {
      path: ':id/field-histories/:field',
      component: () => import('./field-histories/index.vue'),
      meta: { requiresAuth: true, permissions: ['chart-of-accounts:module'] },
    },
  ],
};
