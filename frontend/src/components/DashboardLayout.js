import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { Bell } from 'lucide-react';

export default function DashboardLayout({ children, title, subtitle }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api.get('/shared/notifications').then(r => setNotifications(r.data)).catch(() => {});
  }, []);

  const unread = notifications.filter(n => !n.is_read).length;

  return (
    <div className="page-wrapper">
      <Sidebar notifications={notifications}/>
      <div className="main-content">
        <div className="topbar">
          <div>
            <div className="topbar-title">{title}</div>
            {subtitle && <div className="topbar-sub">{subtitle}</div>}
          </div>
          <div style={{marginLeft:'auto',display:'flex',alignItems:'center',gap:12}}>
            <div style={{position:'relative',cursor:'pointer'}}>
              <Bell size={20} color="var(--text-muted)"/>
              {unread > 0 && (
                <div style={{position:'absolute',top:-4,right:-4,width:16,height:16,background:'var(--danger)',borderRadius:'50%',fontSize:9,fontWeight:700,color:'white',display:'flex',alignItems:'center',justifyContent:'center',border:'2px solid var(--bg)'}}>
                  {unread > 9 ? '9+' : unread}
                </div>
              )}
            </div>
            <div style={{width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--primary),var(--purple))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:13,fontWeight:700,color:'white'}}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
          </div>
        </div>
        <div className="content-area">{children}</div>
      </div>
    </div>
  );
}
