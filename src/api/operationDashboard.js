import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

const delay = data => new Promise(resolve => setTimeout(() => resolve(data), 240));

const formatDate = date => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseDate = value => {
  if (!value) return new Date();
  if (value instanceof Date) return value;
  return new Date(value);
};

const getDatesBetween = params => {
  const end = params.endDate ? parseDate(params.endDate) : new Date();
  const start = params.days ? new Date(end) : parseDate(params.startDate);
  const dates = [];

  if (params.days) {
    start.setDate(end.getDate() - Number(params.days) + 1);
  }

  const cursor = new Date(start);
  while (cursor <= end) {
    dates.push(formatDate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return dates;
};

const summaryMock = {
  developingAgentCount: 9,
  publishedAgentCount: 18,
  developingComponentCount: 6,
  publishedComponentCount: 42,
  registeredUserCount: 286,
  dailyActiveUserCount: 92,
  modelTokenCount: 1063480000,
  knowledgeBaseCount: 18,
  skillLibraryCount: 42,
  loginRecordCount: 128
};

const names = ['张三', '李四', '王五', '赵六', '陈启明', '周晓华', '林可', '何思远', '刘洋', '孙宁', '吴越', '郑航'];

function buildTrend(params) {
  const dates = getDatesBetween(params);
  return {
    dates,
    registeredUsers: dates.map((_, index) => Math.round(180 + index * 1.4 + Math.sin(index / 9) * 8)),
    dailyActiveUsers: dates.map((_, index) => Math.round(62 + Math.sin(index / 3) * 16 + index * 0.18)),
    modelTokens: dates.map((_, index) => Math.round(280000 + Math.cos(index / 4) * 90000 + index * 5200))
  };
}

function buildDailyActiveRecords(params) {
  const dates = getDatesBetween(params);
  const records = [];
  const total = 128;

  for (let i = 0; i < total; i += 1) {
    const date = dates[i % dates.length] || formatDate(new Date());
    const hour = String(8 + (i % 10)).padStart(2, '0');
    const minute = String((i * 7) % 60).padStart(2, '0');
    const second = String((i * 13) % 60).padStart(2, '0');
    const name = names[i % names.length];
    records.push({
      id: i + 1,
      username: name,
      account: `user${String(i + 1).padStart(3, '0')}`,
      loginTime: `${date} ${hour}:${minute}:${second}`
    });
  }

  return records;
}

export function getDefaultDateRange() {
  return [];
}

export function getOperationSummary(params) {
  return delay({ ...summaryMock, range: params });
}

export function getOperationTrend(params) {
  return delay(buildTrend(params));
}

export function getAssetStatistics() {
  return delay({
    assets: [
      { name: '智能体', developing: summaryMock.developingAgentCount, published: summaryMock.publishedAgentCount },
      { name: '组件', developing: summaryMock.developingComponentCount, published: summaryMock.publishedComponentCount }
    ],
    knowledgeSkill: [
      { name: '知识库', value: summaryMock.knowledgeBaseCount },
      { name: '技能库', value: summaryMock.skillLibraryCount }
    ]
  });
}

export function getDailyActiveUsers(params) {
  const records = buildDailyActiveRecords(params);
  const pageNum = params.pageNum || 1;
  const pageSize = params.pageSize || 10;
  const start = (pageNum - 1) * pageSize;

  return delay({
    total: records.length,
    records: records.slice(start, start + pageSize)
  });
}

function downloadWorkbook(filename, sheetName, rows) {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  saveAs(new Blob([buffer], { type: 'application/octet-stream' }), filename);
}

export function exportOperationSummary(params) {
  const rows = [
    { 指标名称: '开发中智能体', 指标值: summaryMock.developingAgentCount, 单位: '个' },
    { 指标名称: '发布智能体', 指标值: summaryMock.publishedAgentCount, 单位: '个' },
    { 指标名称: '开发中组件', 指标值: summaryMock.developingComponentCount, 单位: '个' },
    { 指标名称: '发布组件', 指标值: summaryMock.publishedComponentCount, 单位: '个' },
    { 指标名称: '注册用户数', 指标值: summaryMock.registeredUserCount, 单位: '人' },
    { 指标名称: '日活用户数', 指标值: summaryMock.dailyActiveUserCount, 单位: '人' },
    { 指标名称: '模型 Token 数', 指标值: summaryMock.modelTokenCount, 单位: 'Token' },
    { 指标名称: '知识库数量', 指标值: summaryMock.knowledgeBaseCount, 单位: '个' },
    { 指标名称: '技能库数量', 指标值: summaryMock.skillLibraryCount, 单位: '个' }
  ].map(row => ({ 查询开始日期: params.startDate, 查询结束日期: params.endDate, ...row }));

  downloadWorkbook('万悟平台运营统计结果.xlsx', '运营统计', rows);
  return Promise.resolve(true);
}

export function exportDailyActiveUsers(params) {
  const rows = buildDailyActiveRecords(params).map(item => ({
    用户名: item.username,
    登录账号: item.account,
    登录时间: item.loginTime
  }));

  downloadWorkbook('万悟平台日活明细.xlsx', '日活明细', rows);
  return Promise.resolve(true);
}
