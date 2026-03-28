import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';
import api from '../../utils/api';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday'];
const COLORS = ['rgba(59,130,246,0.15)','rgba(6,214,160,0.15)','rgba(139,92,246,0.15)','rgba(245,158,11,0.15)','rgba(239,68,68,0.15)'];
const TEXT_COLORS = ['#3b82f6','#06d6a0','#8b5cf6','#f59e0b','#ef4444'];

export default function StudentTimetable() {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/timetable').then(r => { setTimetable(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const courseColorMap = {};
  let colorIdx = 0;
  timetable.forEach(t => {
    if (!courseColorMap[t.course_id]) courseColorMap[t.course_id] = colorIdx++ % COLORS.length;
  });

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Timetable</div><div className="section-sub">Your weekly class schedule</div></div>
      </div>
      <div className="card">
        {DAYS.map(day => {
          const dayClasses = timetable.filter(t => t.day_of_week === day);
          return (
            <div key={day} style={{marginBottom:16}}>
              <div style={{fontSize:12,fontWeight:700,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:1,marginBottom:8}}>{day}</div>
              {dayClasses.length ? (
                <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                  {dayClasses.map(t => {
                    const ci = courseColorMap[t.course_id];
                    return (
                      <div key={t.id} style={{background:COLORS[ci],border:`1px solid ${TEXT_COLORS[ci]}30`,borderRadius:8,padding:'10px 14px',minWidth:180}}>
                        <div style={{fontSize:13,fontWeight:700,color:TEXT_COLORS[ci]}}>{t.course_name}</div>
                        <div style={{fontSize:11.5,color:'var(--text-muted)',marginTop:2}}>{t.code}</div>
                        <div style={{display:'flex',gap:10,marginTop:6,fontSize:11.5,color:'var(--text-muted)'}}>
                          <span><Clock size={11} style={{display:'inline',marginRight:3}}/>{t.start_time}–{t.end_time}</span>
                          <span>📍{t.room}</span>
                        </div>
                        {t.teacher_name && <div style={{fontSize:11,color:'var(--text-dim)',marginTop:3}}>{t.teacher_name}</div>}
                      </div>
                    );
                  })}
                </div>
              ) : <div style={{fontSize:12.5,color:'var(--text-dim)',padding:'8px 0'}}>No classes</div>}
            </div>
          );
        })}
      </div>
      {!timetable.length && <div className="empty-state"><Clock/><h3>No timetable</h3><p>No classes scheduled yet.</p></div>}
    </div>
  );
}
