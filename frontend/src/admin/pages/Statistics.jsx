import { useState, useEffect } from 'react';
import { Card, Select, DatePicker, Button, Table, Row, Col, message } from 'antd';
import { ExportOutlined } from '@ant-design/icons';
import ReactECharts from 'echarts-for-react';
import api from '../../services/api';

export default function Statistics() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [groupBy, setGroupBy] = useState('day');
  const [dateRange, setDateRange] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const params = { groupBy };
      if (dateRange) {
        params.startDate = dateRange[0]?.format('YYYY-MM-DD');
        params.endDate = dateRange[1]?.format('YYYY-MM-DD');
      }
      const { data: result } = await api.get('/statistics/reading', { params });
      setData(result);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchStats(); }, [groupBy]);

  const chartOption = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['Sessions', 'Active Users', 'Total Duration (h)'] },
    xAxis: { type: 'category', data: data.map(d => d.period) },
    yAxis: [
      { type: 'value', name: 'Count' },
      { type: 'value', name: 'Hours' }
    ],
    series: [
      { name: 'Sessions', type: 'bar', data: data.map(d => d.sessionCount) },
      { name: 'Active Users', type: 'bar', data: data.map(d => d.activeUsers) },
      { name: 'Total Duration (h)', type: 'line', yAxisIndex: 1, data: data.map(d => Math.round((d.totalDuration || 0) / 3600 * 10) / 10) }
    ]
  };

  const columns = [
    { title: 'Period', dataIndex: 'period' },
    { title: 'Sessions', dataIndex: 'sessionCount' },
    { title: 'Active Users', dataIndex: 'activeUsers' },
    { title: 'Total Duration', render: (_, r) => Math.round((r.totalDuration || 0) / 3600) + 'h' },
  ];

  return (
    <div>
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col><Select value={groupBy} onChange={setGroupBy} options={[
          { label: 'Daily', value: 'day' }, { label: 'Weekly', value: 'week' },
          { label: 'Monthly', value: 'month' }, { label: 'Yearly', value: 'year' }
        ]} /></Col>
        <Col><DatePicker.RangePicker onChange={setDateRange} /></Col>
        <Col><Button type="primary" onClick={fetchStats}>Filter</Button></Col>
        <Col><Button icon={<ExportOutlined />}>Export CSV</Button></Col>
      </Row>
      <Card><ReactECharts option={chartOption} style={{ height: 400 }} /></Card>
      <Card title="Data Table" style={{ marginTop: 16 }}>
        <Table rowKey="period" columns={columns} dataSource={data} loading={loading} size="small" pagination={false} />
      </Card>
    </div>
  );
}
