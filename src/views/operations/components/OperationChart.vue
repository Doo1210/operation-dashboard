<template>
  <div class="chart-card" :class="{ 'chart-card--compact': compact }">
    <div class="chart-card__header">
      <div>
        <h3>{{ title }}</h3>
        <p v-if="subtitle">{{ subtitle }}</p>
      </div>
      <slot name="extra" />
    </div>
    <div ref="chart" class="chart-card__body"></div>
  </div>
</template>

<script>
import * as echarts from 'echarts';

export default {
  name: 'OperationChart',
  props: {
    title: {
      type: String,
      required: true
    },
    subtitle: {
      type: String,
      default: ''
    },
    options: {
      type: Object,
      required: true
    },
    compact: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      chart: null
    };
  },
  watch: {
    options: {
      deep: true,
      handler() {
        this.renderChart();
      }
    }
  },
  mounted() {
    this.chart = echarts.init(this.$refs.chart);
    this.renderChart();
    window.addEventListener('resize', this.resizeChart);
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeChart);
    if (this.chart) {
      this.chart.dispose();
      this.chart = null;
    }
  },
  methods: {
    renderChart() {
      this.$nextTick(() => {
        if (!this.chart) return;
        this.chart.setOption(this.options, true);
        this.chart.resize();
      });
    },
    resizeChart() {
      if (this.chart) this.chart.resize();
    }
  }
};
</script>
