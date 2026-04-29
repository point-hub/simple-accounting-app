import balanceSheetRoutes from './balance-sheet/routes';
import generalLedgerRoutes from './general-ledger/routes';
import profitAndLossRoutes from './profit-and-loss/routes';
import subledgerRoutes from './subledger/routes';
import trialBalanceRoutes from './trial-balance/routes';

export default {
  path: 'accounting-reports',
  children: [
    {
      path: '',
      component: () => import('./index.vue'),
      meta: { requiresAuth: true },
    },
    generalLedgerRoutes,
    subledgerRoutes,
    trialBalanceRoutes,
    profitAndLossRoutes,
    balanceSheetRoutes,
  ],
};
