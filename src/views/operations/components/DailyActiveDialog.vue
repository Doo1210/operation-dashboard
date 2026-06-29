<template>
  <el-dialog
    title="日活明细"
    :visible.sync="dialogVisible"
    width="760px"
    append-to-body
    class="daily-active-dialog"
    @open="handleOpen"
  >
    <div class="daily-active-dialog__toolbar">
      <el-date-picker
        v-model="innerRange"
        type="daterange"
        value-format="yyyy-MM-dd"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        :clearable="true"
      />
      <el-button type="primary" class="dashboard-filter__button" @click="loadData">
        <span class="ui-icon ui-icon--search" />查询
      </el-button>
      <el-button class="dashboard-filter__button" @click="handleExport">
        <span class="ui-icon ui-icon--download" />导出明细
      </el-button>
    </div>
    <el-table v-loading="loading" :data="records" height="360" border>
      <el-table-column prop="username" label="用户名" min-width="120" />
      <el-table-column prop="loginTime" label="登录时间" min-width="180" />
    </el-table>
    <div class="daily-active-dialog__pager">
      <el-pagination
        background
        layout="total, sizes, prev, pager, next"
        :total="total"
        :current-page.sync="pageNum"
        :page-size.sync="pageSize"
        :page-sizes="[10, 20, 50]"
        @size-change="loadData"
        @current-change="loadData"
      />
    </div>
  </el-dialog>
</template>

<script>
import { exportDailyActiveUsers, getDailyActiveUsers } from '@/api/operationDashboard';

export default {
  name: 'DailyActiveDialog',
  props: {
    visible: {
      type: Boolean,
      default: false
    },
    dateRange: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      loading: false,
      innerRange: [],
      records: [],
      total: 0,
      pageNum: 1,
      pageSize: 10
    };
  },
  computed: {
    dialogVisible: {
      get() {
        return this.visible;
      },
      set(value) {
        this.$emit('update:visible', value);
      }
    },
    queryParams() {
      const range = this.innerRange || [];
      return {
        startDate: range[0],
        endDate: range[1],
        pageNum: this.pageNum,
        pageSize: this.pageSize
      };
    }
  },
  methods: {
    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    },
    getDefaultDateRange() {
      const end = new Date();
      const start = new Date();
      start.setMonth(end.getMonth() - 1);
      return [this.formatDate(start), this.formatDate(end)];
    },
    handleOpen() {
      this.innerRange = this.getDefaultDateRange();
      this.pageNum = 1;
      this.loadData();
    },
    async loadData() {
      this.loading = true;
      try {
        const data = await getDailyActiveUsers(this.queryParams);
        this.records = data.records;
        this.total = data.total;
      } finally {
        this.loading = false;
      }
    },
    async handleExport() {
      await exportDailyActiveUsers(this.queryParams);
      this.$message.success('日活明细已导出');
    }
  }
};
</script>
