import React, { useState, useEffect } from 'react';
import { DollarSign } from 'lucide-react';
import api from '../../utils/api';

export default function StudentFees() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/fees').then(r => { setFees(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>;

  const total = fees.reduce((s,f) => s+f.amount, 0);
  const paid = fees.filter(f=>f.status==='paid').reduce((s,f)=>s+f.amount,0);
  const pending = fees.filter(f=>f.status==='pending').reduce((s,f)=>s+f.amount,0);

  return (
    <div className="fade-in">
      <div className="section-header" style={{marginBottom:24}}>
        <div><div className="section-title">Fee Details</div><div className="section-sub">Your fee payment history and pending dues</div></div>
      </div>
      <div className="grid grid-3" style={{marginBottom:24}}>
        <div className="stat-card"><div className="stat-icon" style={{background:'rgba(59,130,246,0.15)'}}><DollarSign size={20} color="#3b82f6"/></div><div className="stat-value">₹{total.toLocaleString()}</div><div className="stat-label">Total Fees</div></div>
        <div className="stat-card"><div className="stat-icon" style={{background:'rgba(16,185,129,0.15)'}}><DollarSign size={20} color="#10b981"/></div><div className="stat-value">₹{paid.toLocaleString()}</div><div className="stat-label">Amount Paid</div></div>
        <div className="stat-card"><div className="stat-icon" style={{background:'rgba(239,68,68,0.15)'}}><DollarSign size={20} color="#ef4444"/></div><div className="stat-value">₹{pending.toLocaleString()}</div><div className="stat-label">Pending Dues</div></div>
      </div>
      <div className="card">
        <div className="section-title" style={{marginBottom:16}}>Payment History</div>
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Fee Type</th><th>Semester</th><th>Amount</th><th>Due Date</th><th>Paid Date</th><th>Transaction ID</th><th>Status</th></tr></thead>
            <tbody>
              {fees.map(f => (
                <tr key={f.id}>
                  <td style={{fontWeight:600}}>{f.fee_type}</td>
                  <td>{f.semester}</td>
                  <td style={{fontWeight:700}}>₹{f.amount.toLocaleString()}</td>
                  <td>{f.due_date}</td>
                  <td>{f.paid_date || '—'}</td>
                  <td><span style={{fontFamily:'var(--mono)',fontSize:11}}>{f.transaction_id || '—'}</span></td>
                  <td><span className={`badge ${f.status==='paid'?'badge-green':'badge-red'}`}>{f.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!fees.length && <div className="empty-state"><DollarSign/><h3>No fee records</h3></div>}
      </div>
    </div>
  );
}
