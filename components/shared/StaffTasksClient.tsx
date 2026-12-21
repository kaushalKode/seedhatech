'use client';

import React, { useState } from 'react';
import { ClipboardCheck, Clock3, Send, AlertCircle } from 'lucide-react';
import { useToast } from '@/components/ui/Toast';

type Task = { id: string; title: string; description: string; actionType: string; status: string; priority: string; dueDate?: string | null; reports: Array<{ id: string; note: string; status: string; minutesSpent: number; createdAt: string }> };

const statuses = ['assigned', 'in_progress', 'completed', 'blocked', 'cancelled'];

export default function StaffTasksClient({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [drafts, setDrafts] = useState<Record<string, { status: string; note: string; minutesSpent: string }>>({});
  const { success, error } = useToast();
  const draft = (task: Task) => drafts[task.id] || { status: task.status, note: '', minutesSpent: '' };

  const submitReport = async (task: Task) => {
    const values = draft(task);
    const res = await fetch(`/api/staff/tasks/${task.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...values, minutesSpent: Number(values.minutesSpent || 0) }) });
    const data = await res.json();
    if (!data.success) return error(data.message || 'Could not submit report.');
    setTasks(tasks.map((item) => item.id === task.id ? { ...item, status: values.status, reports: [{ id: data.createdReport.id, note: values.note, status: values.status, minutesSpent: Number(values.minutesSpent || 0), createdAt: new Date().toISOString() }, ...item.reports] } : item));
    setDrafts({ ...drafts, [task.id]: { status: values.status, note: '', minutesSpent: '' } });
    success('Task report submitted to the owner.');
  };

  return <div className="space-y-6">
    <div><h2 className="text-xl md:text-2xl font-black text-neutral-900 flex items-center gap-2"><ClipboardCheck className="h-6 w-6" /> My Assigned Tasks</h2><p className="text-xs text-neutral-400 font-semibold">Complete the owner-defined actions and report progress with notes and time spent.</p></div>
    {tasks.length === 0 ? <div className="bg-white rounded-2xl border border-neutral-100 p-12 text-center text-xs text-neutral-400">No tasks have been assigned to you yet.</div> : <div className="space-y-5">{tasks.map((task) => { const values = draft(task); return <div key={task.id} className="bg-white rounded-2xl border border-neutral-100 shadow-card p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3"><div><div className="flex items-center gap-2"><span className="text-[10px] uppercase font-bold text-blue-600">{task.actionType.replaceAll('_', ' ')}</span><span className="text-[10px] uppercase font-bold text-neutral-400">{task.priority}</span></div><h3 className="text-sm font-black text-neutral-900 mt-1">{task.title}</h3><p className="text-xs text-neutral-500 mt-2">{task.description || 'No additional instructions.'}</p></div><span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-neutral-500"><Clock3 className="h-3 w-3" /> {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</span></div>
      <div className="grid grid-cols-1 md:grid-cols-[160px_1fr_120px_auto] gap-3 items-end"><label className="text-[10px] font-bold text-neutral-500">Status<select value={values.status} onChange={(e) => setDrafts({ ...drafts, [task.id]: { ...values, status: e.target.value } })} className="input-field mt-1">{statuses.map((status) => <option key={status} value={status}>{status.replace('_', ' ')}</option>)}</select></label><label className="text-[10px] font-bold text-neutral-500">Progress note<textarea value={values.note} onChange={(e) => setDrafts({ ...drafts, [task.id]: { ...values, note: e.target.value } })} className="input-field mt-1 min-h-10" placeholder="What did you do?" /></label><label className="text-[10px] font-bold text-neutral-500">Minutes<input type="number" min="0" value={values.minutesSpent} onChange={(e) => setDrafts({ ...drafts, [task.id]: { ...values, minutesSpent: e.target.value } })} className="input-field mt-1" /></label><button onClick={() => submitReport(task)} className="btn-primary h-10 text-xs gap-2"><Send className="h-3.5 w-3.5" /> Report</button></div>
      {task.reports.length > 0 && <div className="border-t border-neutral-100 pt-4 space-y-2"><p className="text-[10px] uppercase font-bold text-neutral-400">Your recent reports</p>{task.reports.slice(0, 3).map((report) => <div key={report.id} className="flex gap-2 text-xs text-neutral-600"><AlertCircle className="h-3.5 w-3.5 text-neutral-400 mt-0.5" /><span><b>{report.status.replace('_', ' ')}</b> · {report.note || 'No note'} · {report.minutesSpent} min</span></div>)}</div>}
    </div>; })}</div>}
  </div>;
}
