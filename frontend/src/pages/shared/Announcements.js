import React, { useState, useEffect } from 'react';
import { Megaphone } from 'lucide-react';
import api from '../../utils/api';

export default function Announcements() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/shared/announcements').then(r => { setItems(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Announcements</div><div className="section-sub">{items.length} announcements</div></div>
      </div>
      <div style={{display:'flex',flexDirection:'column',gap:12}}>
        {items.map(a => (
          <div key={a.id} className="card" style={{borderLeft:`3px solid ${a.priority==='high'?'var(--danger)':'var(--primary)'}`}}>
            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8,flexWrap:'wrap',gap:8}}>
              <div style={{fontSize:15,fontWeight:700,color:'var(--text)'}}>{a.title}</div>
              <div style={{display:'flex',gap:8}}>
                {a.priority === 'high' && <span className="badge badge-red">High Priority</span>}
                <span className={`badge ${a.target_role==='all'?'badge-blue':a.target_role==='student'?'badge-green':'badge-purple'}`}>{a.target_role}</span>
              </div>
            </div>
            <div style={{fontSize:13.5,color:'var(--text-muted)',lineHeight:1.6,marginBottom:12}}>{a.content}</div>
            <div style={{fontSize:12,color:'var(--text-dim)'}}>Posted by {a.author} • {a.created_at?.slice(0,10)}</div>
          </div>
        ))}
      </div>
      {!items.length && <div className="empty-state"><Megaphone/><h3>No announcements</h3></div>}
    </div>
  );
}
