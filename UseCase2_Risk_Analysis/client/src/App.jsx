import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import RiskBarChart from './components/RiskBarChart.jsx';
import TopRiskList from './components/TopRiskList.jsx';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App(){
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchTasks(){
    try {
      setLoading(true);
      const { data } = await axios.get(`${API}/tasks`);
      setTasks(data);
    } catch(e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchTasks(); }, []);

  async function addSample(){
    const sample = {
      title: 'Sample task ' + (tasks.length+1),
      dueDate: new Date(Date.now() + (Math.floor(Math.random()*10)+1) * 86400000),
      dependencies: Array.from({length: Math.floor(Math.random()*3)}, (_,i) => 'dep-'+i),
      status: ['pending','in-progress','done'][Math.floor(Math.random()*3)]
    };
    await axios.post(`${API}/tasks`, sample);
    fetchTasks();
  }

  const top5 = useMemo(() => [...tasks].sort((a,b)=>b.riskScore - a.riskScore).slice(0,5), [tasks]);

  return (
    <div style={{ padding: 24, fontFamily: 'ui-sans-serif, system-ui' }}>
      <header style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <h1 style={{ margin: 0 }}>Risk Analysis Dashboard</h1>
        <div>
          <button onClick={fetchTasks} style={{ padding:'8px 12px', marginRight:8 }}>Refresh</button>
          <button onClick={addSample} style={{ padding:'8px 12px' }}>Add Sample Task</button>
        </div>
      </header>

      {loading && <p>Loading…</p>}
      {error && <p style={{ color:'red' }}>{error}</p>}

      {!loading && (
        <>
          <section style={{ marginTop: 24 }}>
            <h2 style={{ marginBottom: 8 }}>Top 5 Riskiest Tasks</h2>
            <RiskBarChart data={top5} />
          </section>

          <section style={{ marginTop: 24 }}>
            <h2 style={{ marginBottom: 8 }}>All Tasks (with rationale)</h2>
            <TopRiskList tasks={tasks} />
          </section>
        </>
      )}
    </div>
  );
}
