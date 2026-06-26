import Vue from 'vue';
import Router from 'vue-router';
import OperationDashboard from '@/views/operations/OperationDashboard.vue';

Vue.use(Router);

const router = new Router({
  mode: 'hash',
  routes: [
    {
      path: '/',
      redirect: '/operations/dashboard'
    },
    {
      path: '/operations/dashboard',
      name: 'OperationDashboard',
      component: OperationDashboard,
      meta: { title: '运营看板' }
    }
  ]
});

router.afterEach(to => {
  if (to.meta && to.meta.title) {
    document.title = to.meta.title;
  }
});

export default router;
