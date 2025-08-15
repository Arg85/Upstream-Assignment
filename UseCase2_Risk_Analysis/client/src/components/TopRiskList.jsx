import React from 'react';

export default function TopRiskList({ tasks }){
  return (
    <div style={{ background:'#fff', borderRadius:12, padding:16, boxShadow:'0 4px 24px rgba(0,0,0,0.06)' }}>
      <ul style={{ listStyle:'none', padding:0, margin:0 }}>
        {tasks.map(t => (
          <li key={t._id} style={{ borderBottom:'1px solid #eee', padding:'12px 0' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
              <div style={{ maxWidth:'70%' }}>
                <strong>{t.title}</strong>
                <div style={{ fontSize:12, color:'#555' }}>
                  Due: {new Date(t.dueDate).toLocaleDateString()} — Status: {t.status} — Deps: {t.dependencies?.length || 0}
                </div>
                <div style={{ marginTop:6 }}>{t.riskRationale}</div>
              </div>
              <div style={{ fontSize:24, fontWeight:700 }}>{t.riskScore}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
