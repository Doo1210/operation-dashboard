# 万悟平台运营看板

基于 Vue 2 + Vue CLI + Element UI + Vue Router + Vuex + ECharts 的单屏运营看板前端。

## 功能

- 单屏展示平台运营核心指标
- 日期范围查询，默认最近一个月
- 统计结果导出
- 日活明细弹窗查询与导出
- ECharts 展示日活 Token 趋势、资产建设统计、知识库/技能库统计
- 预留 qiankun 微前端生命周期

## 启动

```bash
npm install
npm run serve
```

## 构建

```bash
npm run build
```

## 说明

当前接口封装位于 `src/api/operationDashboard.js`，默认使用 Mock 数据。后端接口就绪后可替换为真实 HTTP 请求。
