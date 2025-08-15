import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import html2canvas from 'html2canvas';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

const API = 'http://localhost:5000/api';

export default function App(){
  const [tasks, setTasks] = useState([]);
  const [selected, setSelected] = useState({ chart: true, table: true });
  const chartRef = useRef(null);
  const tableRef = useRef(null);

  useEffect(()=>{ fetchTasks(); },[]);

  async function fetchTasks(){
    const { data } = await axios.get(`${API}/tasks`);
    setTasks(data);
  }

  async function exportPpt(){
    const widgets = [];

    if (selected.chart && chartRef.current) {
      const canvas = await html2canvas(chartRef.current);
      widgets.push({ title: 'Top 5 Tasks', imageDataUrl: canvas.toDataURL('image/png') });
    }

    if (selected.table && tableRef.current) {
      const canvas = await html2canvas(tableRef.current);
      widgets.push({ title: 'All Tasks Table', imageDataUrl: canvas.toDataURL('image/png') });
    }

    const { data } = await axios.post(`${API}/exports/ppt`, {
      widgets,
      template: { title: 'Tasks Dashboard Export', footerText: 'Generated 2025' }
    });

    const status = await axios.get(`${API}/exports/${data.exportId}/status`);
    if (status.data.state === 'ready') {
      window.location.href = `${API}/exports/${data.exportId}/download`;
    }
  }

  const top5 = [...tasks].sort((a,b)=>b.score - a.score).slice(0,5);

  return (
    <div style={{ padding: 20 }}>
      <h1>Tasks Dashboard</h1>

      <div style={{ display:'flex', gap:16, marginBottom:16 }}>
        <label><input type="checkbox" checked={selected.chart} onChange={e=>setSelected(s=>({...s,chart:e.target.checked}))}/> Chart</label>
        <label><input type="checkbox" checked={selected.table} onChange={e=>setSelected(s=>({...s,table:e.target.checked}))}/> Table</label>
        <button onClick={exportPpt}>Export to PPT</button>
      </div>

      <div ref={chartRef} style={{ background:'#fff', padding:16, marginBottom:24 }}>
        <h2>Top 5 Tasks by Score</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={top5}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="title" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="score" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div ref={tableRef} style={{ background:'#fff', padding:16 }}>
        <h2>All Tasks</h2>
        <table style={{ width:'100%', borderCollapse:'collapse' }}>
          <thead>
            <tr>
              <th style={{ borderBottom:'1px solid #ccc', padding:8 }}>Title</th>
              <th style={{ borderBottom:'1px solid #ccc', padding:8 }}>Status</th>
              <th style={{ borderBottom:'1px solid #ccc', padding:8 }}>Score</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map(t => (
              <tr key={t._id}>
                <td style={{ padding:8 }}>{t.title}</td>
                <td style={{ padding:8 }}>{t.status}</td>
                <td style={{ padding:8 }}>{t.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
