<template>
  <div class="metric-card" :class="[`metric-card--${theme}`, { 'metric-card--single': !(items && items.length) }]">
    <div class="metric-card__meta">
      <span class="metric-card__label">{{ label }}</span>
    </div>
    <div v-if="items && items.length" class="metric-card__items">
      <div v-for="item in items" :key="item.label" class="metric-card__item">
        <span>{{ item.label }}</span>
        <strong class="metric-card__number">
          {{ formatItemValue(item) }}<em v-if="item.unit">{{ item.unit }}</em>
        </strong>
      </div>
    </div>
    <template v-else>
      <div class="metric-card__value">
        {{ displayValue }}<em v-if="unit">{{ unit }}</em>
      </div>
    </template>
  </div>
</template>

<script>
export default {
  name: 'MetricCard',
  props: {
    label: {
      type: String,
      required: true
    },
    value: {
      type: [Number, String],
      default: 0
    },
    unit: {
      type: String,
      default: ''
    },
    desc: {
      type: String,
      default: ''
    },
    theme: {
      type: String,
      default: 'blue'
    },
    formatter: {
      type: Function,
      default: null
    },
    items: {
      type: Array,
      default: () => []
    }
  },
  computed: {
    displayValue() {
      return this.formatter ? this.formatter(this.value) : this.value;
    }
  },
  methods: {
    formatItemValue(item) {
      if (item.formatter) return item.formatter(item.value);
      return item.value || 0;
    }
  }
};
</script>
