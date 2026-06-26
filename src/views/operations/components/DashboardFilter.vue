<template>
  <div class="dashboard-filter">
    <div class="dashboard-filter__title">
      <h1>运营看板</h1>
    </div>
    <div class="dashboard-filter__actions">
      <el-button-group>
        <el-button :type="activeRange === 'all' ? 'primary' : 'default'" @click="setAllRange">全部日期</el-button>
        <el-button :type="activeRange === '7' ? 'primary' : 'default'" @click="setQuickRange(7)">近7天</el-button>
        <el-button :type="activeRange === '30' ? 'primary' : 'default'" @click="setQuickRange(30)">近30天</el-button>
      </el-button-group>
      <el-date-picker
        v-model="innerRange"
        type="daterange"
        value-format="yyyy-MM-dd"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        :clearable="true"
        class="dashboard-filter__date"
        @change="handleDateRangeChange"
      />
      <el-button type="primary" class="dashboard-filter__button" @click="$emit('search')">
        <span class="ui-icon ui-icon--search" />查询
      </el-button>
      <el-button class="dashboard-filter__button" @click="$emit('reset')">
        <span class="ui-icon ui-icon--refresh" />重置
      </el-button>
      <el-button class="dashboard-filter__button" @click="$emit('export-summary')">
        <span class="ui-icon ui-icon--download" />导出统计结果
      </el-button>
      <el-button type="success" class="dashboard-filter__button" @click="$emit('open-active-dialog')">
        <span class="ui-icon ui-icon--document" />日活明细
      </el-button>
    </div>
  </div>
</template>

<script>
const formatDate = date => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default {
  name: 'DashboardFilter',
  props: {
    value: {
      type: Array,
      required: true
    },
    resetKey: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      innerRange: this.value,
      activeRange: 'all'
    };
  },
  watch: {
    value(value) {
      this.innerRange = value;
      this.activeRange = value && value.length ? this.activeRange : 'all';
    },
    resetKey() {
      this.activeRange = 'all';
      this.innerRange = [];
    }
  },
  methods: {
    emitRangeChange() {
      const range = this.innerRange || [];
      this.$emit('input', range);
      this.$emit('change', range);
    },
    handleDateRangeChange() {
      this.activeRange = this.innerRange && this.innerRange.length ? '' : 'all';
      this.emitRangeChange();
    },
    setQuickRange(days) {
      const end = new Date();
      const start = new Date();
      start.setDate(end.getDate() - days + 1);
      this.activeRange = String(days);
      this.innerRange = [formatDate(start), formatDate(end)];
      this.emitRangeChange();
    },
    setAllRange() {
      this.activeRange = 'all';
      this.innerRange = [];
      this.emitRangeChange();
    }
  }
};
</script>
