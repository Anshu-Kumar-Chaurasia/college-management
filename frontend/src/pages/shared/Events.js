import React, { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import api from '../../utils/api';

const typeColors = { cultural:'badge-purple', sports:'badge-green', placement:'badge-blue', general:'badge-gray' };

export default function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/shared/events').then(r => { setEvents(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  const upcoming = events.filter(e => new Date(e.event_date) >= new Date());
  const past = events.filter(e => new Date(e.event_date) < new Date());

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Events</div><div className="section-sub">{upcoming.length} upcoming, {past.length} past</div></div>
      </div>

      {upcoming.length > 0 && (
        <div style={{marginBottom:28}}>
          <div style={{fontSize:12,fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:1,marginBottom:12}}>Upcoming Events</div>
          <div className="grid grid-2">
            {upcoming.map(e => (
              <div key={e.id} className="card" style={{borderTop:`3px solid var(--primary)`}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
                  <div style={{fontSize:15,fontWeight:700,color:'var(--text)'}}>{e.title}</div>
                  <span className={`badge ${typeColors[e.type]||'badge-gray'}`}>{e.type}</span>
                </div>
                <div style={{fontSize:13,color:'var(--text-muted)',marginBottom:10,lineHeight:1.5}}>{e.description}</div>
                <div style={{display:'flex',gap:16,fontSize:12.5}}>
                  <span style={{color:'var(--primary)'}}><Calendar size={12} style={{display:'inline',marginRight:4}}/>{e.event_date}</span>
                  <span style={{color:'var(--text-muted)'}}>📍 {e.location}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {past.length > 0 && (
        <div>
          <div style={{fontSize:12,fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:1,marginBottom:12}}>Past Events</div>
          <div className="grid grid-2">
            {past.map(e => (
              <div key={e.id} className="card" style={{opacity:0.7}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:8}}>
                  <div style={{fontSize:14,fontWeight:600,color:'var(--text)'}}>{e.title}</div>
                  <span className={`badge ${typeColors[e.type]||'badge-gray'}`}>{e.type}</span>
                </div>
                <div style={{fontSize:12,color:'var(--text-muted)'}}><Calendar size={11} style={{display:'inline',marginRight:4}}/>{e.event_date} • {e.location}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!events.length && <div className="empty-state"><Calendar/><h3>No events</h3><p>No events have been scheduled.</p></div>}
    </div>
  );
}
