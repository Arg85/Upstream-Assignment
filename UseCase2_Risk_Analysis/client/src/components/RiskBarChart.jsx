import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer } from 'recharts';

export default function RiskBarChart({ data }){
  const chartData = data.map(t => ({ title: t.title, riskScore: t.riskScore }));
  return (
    <div style={{ width:'100%', height: 340, background:'#fff', borderRadius: 12, padding: 16, boxShadow:'0 4px 24px rgba(0,0,0,0.06)' }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="title" />
          <YAxis domain={[0, 100]} />
          <Tooltip />
          <Bar dataKey="riskScore" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
