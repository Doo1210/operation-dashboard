<template>
  <div class="operation-dashboard">
    <dashboard-filter
      v-model="dateRange"
      :reset-key="filterResetKey"
      @search="loadDashboard"
      @reset="handleReset"
      @export-summary="handleExportSummary"
      @open-active-dialog="activeDialogVisible = true"
    />

    <section class="metric-section" v-loading="summaryLoading">
      <div class="metric-row metric-row--top">
        <metric-card
          v-for="item in primaryMetrics"
          :key="item.key"
          :label="item.label"
          :value="item.value"
          :unit="item.unit"
          :desc="item.desc"
          :theme="item.theme"
          :items="item.items"
          :formatter="item.formatter"
        />
      </div>
      <div class="metric-row metric-row--bottom">
        <metric-card
          v-for="item in secondaryMetrics"
          :key="item.key"
          :label="item.label"
          :value="item.value"
          :unit="item.unit"
          :desc="item.desc"
          :theme="item.theme"
          :items="item.items"
          :formatter="item.formatter"
        />
      </div>
    </section>

    <section class="trend-section">
      <div class="trend-section__header">
        <div>
          <h2>趋势图</h2>
        </div>
        <el-radio-group v-model="trendRangeDays" size="small" @change="loadTrendData">
          <el-radio-button :label="7">近7天</el-radio-button>
          <el-radio-button :label="30">近30天</el-radio-button>
          <el-radio-button :label="180">近180天</el-radio-button>
        </el-radio-group>
      </div>

      <div class="trend-grid">
        <operation-chart
          title="用户趋势图"
          subtitle="注册用户及日活用户趋势"
          :options="userTrendChartOptions"
        />

        <operation-chart
          title="Token 调用趋势图"
          subtitle="模型 Token 调用量趋势"
          :options="tokenTrendChartOptions"
        />
      </div>
    </section>

    <daily-active-dialog :visible.sync="activeDialogVisible" :date-range="dateRange" />
  </div>
</template>

<script>
import DashboardFilter from './components/DashboardFilter.vue';
import DailyActiveDialog from './components/DailyActiveDialog.vue';
import MetricCard from './components/MetricCard.vue';
import OperationChart from './components/OperationChart.vue';
import {
  exportDailyActiveUsers,
  exportOperationSummary,
  getDefaultDateRange,
  getOperationSummary,
  getOperationTrend
} from '@/api/operationDashboard';

export default {
  name: 'OperationDashboard',
  components: {
    DashboardFilter,
    DailyActiveDialog,
    MetricCard,
    OperationChart
  },
  data() {
    return {
      summaryLoading: false,
      activeDialogVisible: false,
      filterResetKey: 0,
      dateRange: getDefaultDateRange(),
      trendRangeDays: 7,
      summary: {},
      trend: {
        dates: [],
        registeredUsers: [],
        dailyActiveUsers: [],
        modelTokens: []
      }
    };
  },
  computed: {
    queryParams() {
      const range = this.dateRange || [];
      return {
        startDate: range[0],
        endDate: range[1]
      };
    },
    primaryMetrics() {
      return [
        {
          key: 'agentCount',
          label: '智能体',
          desc: '智能体建设状态',
          theme: 'blue',
          items: [
            { label: '已发布', value: this.summary.publishedAgentCount, unit: '个' },
            { label: '开发中', value: this.summary.developingAgentCount, unit: '个' }
          ]
        },
        {
          key: 'componentCount',
          label: '组件',
          desc: '组件能力建设状态',
          theme: 'cyan',
          items: [
            { label: '已发布', value: this.summary.publishedComponentCount, unit: '个' },
            { label: '开发中', value: this.summary.developingComponentCount, unit: '个' }
          ]
        },
        {
          key: 'knowledgeBaseCount',
          label: '知识库',
          value: this.summary.knowledgeBaseCount,
          unit: '个',
          desc: '沉淀知识库资产',
          theme: 'sky'
        },
        {
          key: 'skillLibraryCount',
          label: '技能',
          value: this.summary.skillLibraryCount,
          unit: '个',
          desc: '沉淀技能资产',
          theme: 'violet'
        }
      ];
    },
    secondaryMetrics() {
      return [
        {
          key: 'userCount',
          label: '用户数',
          desc: '注册用户与日活用户',
          theme: 'green',
          items: [
            { label: '注册用户', value: this.summary.registeredUserCount, unit: '人' },
            { label: '日活用户', value: this.summary.dailyActiveUserCount, unit: '人' }
          ]
        },
        {
          key: 'modelTokenCount',
          label: 'Token 调用量',
          value: this.summary.modelTokenCount,
          unit: 'Token',
          desc: '模型累计调用消耗',
          theme: 'orange',
          formatter: this.formatToken
        }
      ];
    },
    userTrendChartOptions() {
      const registeredAxisRange = this.getAxisRange(this.trend.registeredUsers);
      const activeAxisRange = this.getAxisRange(this.trend.dailyActiveUsers);

      return {
        color: ['#5b6ff5', '#10b981'],
        tooltip: { trigger: 'axis' },
        legend: { top: 4, right: 24, data: ['注册用户', '日活用户'] },
        grid: { left: 58, right: 76, top: 62, bottom: 30 },
        xAxis: { type: 'category', boundaryGap: false, data: this.trend.dates.map(date => this.formatAxisDate(date)), axisTick: { show: false } },
        yAxis: [
          {
            type: 'value',
            name: '注册用户',
            position: 'left',
            scale: true,
            min: registeredAxisRange.min,
            max: registeredAxisRange.max,
            splitNumber: 5,
            axisLabel: { formatter: value => `${value}人` },
            splitLine: { lineStyle: { type: 'dashed', color: '#e9eef8' } }
          },
          {
            type: 'value',
            name: '日活用户',
            position: 'right',
            nameLocation: 'end',
            nameGap: 18,
            scale: true,
            min: activeAxisRange.min,
            max: activeAxisRange.max,
            splitNumber: 5,
            axisLabel: { formatter: value => `${value}人` },
            splitLine: { show: false }
          }
        ],
        series: [
          {
            name: '注册用户',
            type: 'line',
            yAxisIndex: 0,
            smooth: true,
            showSymbol: false,
            data: this.trend.registeredUsers,
            areaStyle: { color: 'rgba(91, 111, 245, 0.12)' }
          },
          {
            name: '日活用户',
            type: 'line',
            yAxisIndex: 1,
            smooth: true,
            showSymbol: false,
            data: this.trend.dailyActiveUsers,
            areaStyle: { color: 'rgba(16, 185, 129, 0.10)' }
          }
        ]
      };
    },
    tokenTrendChartOptions() {
      const tokenAxisRange = this.getAxisRange(this.trend.modelTokens);

      return {
        color: ['#f59e0b'],
        tooltip: {
          trigger: 'axis',
          formatter: params => {
            const item = params[0];
            return `${item.axisValue}<br/>${item.marker}${item.seriesName}：${this.formatToken(item.value)}`;
          }
        },
        legend: { top: 0, right: 8, data: ['Token 调用量'] },
        grid: { left: 68, right: 24, top: 42, bottom: 30 },
        xAxis: { type: 'category', boundaryGap: false, data: this.trend.dates.map(date => this.formatAxisDate(date)), axisTick: { show: false } },
        yAxis: {
          type: 'value',
          name: 'Token',
          scale: true,
          min: tokenAxisRange.min,
          max: tokenAxisRange.max,
          splitNumber: 5,
          splitLine: { lineStyle: { type: 'dashed', color: '#e9eef8' } },
          axisLabel: { formatter: value => this.formatToken(value) }
        },
        series: [
          {
            name: 'Token 调用量',
            type: 'line',
            smooth: true,
            showSymbol: false,
            data: this.trend.modelTokens,
            areaStyle: { color: 'rgba(245, 158, 11, 0.16)' }
          }
        ]
      };
    }
  },
  mounted() {
    this.loadDashboard();
  },
  methods: {
    async loadDashboard() {
      this.summaryLoading = true;
      try {
        const summary = await getOperationSummary(this.queryParams);
        this.summary = summary;
        await this.loadTrendData();
      } finally {
        this.summaryLoading = false;
      }
    },
    async loadTrendData() {
      this.trend = await getOperationTrend({ days: this.trendRangeDays });
    },
    handleReset() {
      this.dateRange = getDefaultDateRange();
      this.filterResetKey += 1;
      this.loadDashboard();
    },
    async handleExportSummary() {
      await exportOperationSummary(this.queryParams);
      this.$message.success('运营统计结果已导出');
    },
    async handleExportDailyActive() {
      await exportDailyActiveUsers(this.queryParams);
      this.$message.success('日活明细已导出');
    },
    formatToken(value) {
      const numberValue = Number(value || 0);
      if (numberValue >= 100000000) return `${(numberValue / 100000000).toFixed(4)} 亿`;
      if (numberValue >= 10000) return `${(numberValue / 10000).toFixed(2)} 万`;
      return numberValue.toLocaleString();
    },
    getAxisRange(values, paddingRatio = 0.1) {
      const numbers = values
        .map(value => Number(value))
        .filter(value => Number.isFinite(value));

      if (!numbers.length) {
        return { min: 0, max: 10 };
      }

      const minValue = Math.min(...numbers);
      const maxValue = Math.max(...numbers);

      if (minValue === maxValue) {
        const padding = Math.max(Math.ceil(maxValue * paddingRatio), 1);
        return {
          min: Math.max(0, minValue - padding),
          max: maxValue + padding
        };
      }

      const range = maxValue - minValue;
      const padding = Math.max(Math.ceil(range * paddingRatio), 1);

      return {
        min: Math.max(0, Math.floor(minValue - padding)),
        max: Math.ceil(maxValue + padding)
      };
    },
    formatAxisDate(date) {
      if (!date) return '';
      return this.trendRangeDays > 30 ? date.slice(5) : date.slice(5);
    }
  }
};
</script>
