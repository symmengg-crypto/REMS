import { useState, useEffect, useRef } from "react";

// ── Constants ─────────────────────────────────────────────────────
const GRADES    = ["Nursery", "Jr KG", "Sr KG", "Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6"];
const DIVISIONS = ["None", "A", "B"];
const SUBJECTS  = ["English", "Urdu", "Mathematics", "Science", "Social Studies", "Islamiyat", "Art", "Computer"];
const SYLLABUS_SUBJECTS = ["English", "Maths", "EVS", "Gujarati", "Hindi", "Deeniyat", "GK", "HPE", "Drawing", "Computer"];
const MONTHS    = ["July","August","September","October","November","December","January","February","March","April","May","June"];
const CHECKING_OPTIONS = ["Daily","Alternate Day","Twice a Week","Once a Week","After Completion of Chapter"];
const TEACHERS_LIST = ["Ms. Saleha","Ms. Ayesha","Ms. Fatima","Ms. Zainab","Ms. Hira","Mr. Ahmed","Ms. Nadia","Ms. Rabia"];

const TABS = [
  { id: "dashboard",    label: "Dashboard",            icon: "🏠" },
  { id: "syllabus",     label: "Syllabus Coverage",    icon: "📘" },
  { id: "experiential", label: "Experiential Learning", icon: "🌱" },
  { id: "strategies",   label: "New Strategies",       icon: "💡" },
  { id: "tasks",        label: "Task Reports",          icon: "📝" },
  { id: "view-all",     label: "All Reports",           icon: "📊" },
];

const STORAGE_KEYS = {
  syllabus: "radiance_syllabus",
  experiential: "radiance_experiential",
  strategies: "radiance_strategies",
  tasks: "radiance_tasks",
  assigned: "radiance_assigned",
};

function emptyForm(type) {
  const base = { teacher: "", grade: GRADES[0], division: "None", month: MONTHS[0], id: "" };
  if (type === "syllabus")     return { ...base, subject: SYLLABUS_SUBJECTS[0], topicsPlanned: "", topicsCovered: "", submissionDate: "", startDate: "", completionDate: "", worksheetPrepared: "No", worksheetSent: "No", worksheetFile: null, checkingDone: CHECKING_OPTIONS[0], notes: "" };
  if (type === "experiential") return { ...base, subject: SUBJECTS[0], topic: "", activity: "", materials: "", outcome: "", photos: [] };
  if (type === "strategies")   return { ...base, subject: SUBJECTS[0], strategy: "", description: "", studentResponse: "" };
  if (type === "tasks")        return { ...base, subject: SUBJECTS[0], taskTitle: "", taskDetails: "", completionStatus: "Pending", remarks: "" };
  if (type === "assigned")     return { assignedTo: "", taskTitle: "", taskDetails: "", dueDate: "", priority: "Normal", id: "" };
}

// ── Storage hook ──────────────────────────────────────────────────
function useStorage(key, initial) {
  const [data, setData]     = useState(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    (async () => {
      try {
        const r = await window.storage.get(key);
        if (r && r.value) setData(JSON.parse(r.value));
      } catch (e) {}
      setLoaded(true);
    })();
  }, [key]);
  const save = async (nd) => {
    setData(nd);
    try { await window.storage.set(key, JSON.stringify(nd)); } catch (e) {}
  };
  return [data, save, loaded];
}

// ── UI Primitives ─────────────────────────────────────────────────
const inputCls    = "border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white w-full";
const textareaCls = `${inputCls} resize-none`;

function Badge({ text, color }) {
  const c = { green:"bg-emerald-100 text-emerald-700", blue:"bg-blue-100 text-blue-700", amber:"bg-amber-100 text-amber-700", rose:"bg-rose-100 text-rose-700", purple:"bg-purple-100 text-purple-700", teal:"bg-teal-100 text-teal-700", indigo:"bg-indigo-100 text-indigo-700" };
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${c[color]||c.blue}`}>{text}</span>;
}
function Field({ label, children }) {
  return <div className="flex flex-col gap-1"><label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</label>{children}</div>;
}
function Sel({ value, onChange, options }) {
  return <select className={inputCls} value={value} onChange={e => onChange(e.target.value)}>{options.map(o=><option key={o} value={o}>{o}</option>)}</select>;
}
function Toast({ msg, type="success", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 2800); return () => clearTimeout(t); }, []);
  const bg   = type==="delete" ? "bg-rose-600" : type==="error" ? "bg-orange-600" : "bg-teal-700";
  const icon = type==="delete" ? "🗑️" : type==="error" ? "⚠️" : "✅";
  return <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 ${bg} text-white text-sm px-5 py-3 rounded-full shadow-lg z-50 flex items-center gap-2 whitespace-nowrap`}><span>{icon}</span>{msg}</div>;
}
function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl p-5 w-full max-w-xs space-y-4 shadow-xl">
        <p className="text-sm font-semibold text-slate-800 text-center">{message}</p>
        <p className="text-xs text-slate-500 text-center">This action cannot be undone.</p>
        <div className="flex gap-2">
          <button onClick={onCancel}  className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-xl text-sm font-medium">Cancel</button>
          <button onClick={onConfirm} className="flex-1 bg-rose-500 text-white py-2 rounded-xl text-sm font-semibold">Delete</button>
        </div>
      </div>
    </div>
  );
}
function StatCard({ icon, label, value, color }) {
  const bg = { teal:"from-teal-500 to-teal-700", amber:"from-amber-400 to-amber-600", purple:"from-purple-500 to-purple-700", rose:"from-rose-400 to-rose-600", indigo:"from-indigo-500 to-indigo-700" };
  return (
    <div className={`bg-gradient-to-br ${bg[color]} rounded-2xl p-4 text-white flex flex-col gap-1`}>
      <span className="text-2xl">{icon}</span>
      <span className="text-3xl font-bold">{value}</span>
      <span className="text-xs opacity-80">{label}</span>
    </div>
  );
}
function EntryCard({ accentColor, headerLeft, headerRight, badges, body, onEdit, onDelete }) {
  const bdr = { blue:"border-blue-100", green:"border-emerald-100", amber:"border-amber-100", rose:"border-rose-100" };
  return (
    <div className={`bg-white border ${bdr[accentColor]||"border-slate-100"} rounded-2xl p-4 space-y-2`}>
      <div className="flex items-center justify-between"><span className="text-sm font-semibold text-slate-800">{headerLeft}</span>{headerRight}</div>
      <div className="flex gap-2 flex-wrap">{badges}</div>
      {body}
      <div className="flex gap-2 pt-1">
        <button onClick={onEdit}   className="flex items-center gap-1 text-xs font-medium text-teal-600 border border-teal-200 bg-teal-50 px-3 py-1.5 rounded-lg hover:bg-teal-100 transition-colors">✏️ Edit</button>
        <button onClick={onDelete} className="flex items-center gap-1 text-xs font-medium text-rose-500 border border-rose-200 bg-rose-50 px-3 py-1.5 rounded-lg hover:bg-rose-100 transition-colors">🗑️ Delete</button>
      </div>
    </div>
  );
}

// ── Shared base fields: Teacher (manual), Grade, Division, Month ──
function BaseFields({ vals, setFn }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Field label="Teacher Name">
        <input className={inputCls} value={vals.teacher} onChange={e=>setFn("teacher",e.target.value)} placeholder="Enter your name"/>
      </Field>
      <Field label="Month"><Sel value={vals.month} onChange={v=>setFn("month",v)} options={MONTHS}/></Field>
      <Field label="Grade"><Sel value={vals.grade} onChange={v=>setFn("grade",v)} options={GRADES}/></Field>
      <Field label="Division"><Sel value={vals.division} onChange={v=>setFn("division",v)} options={DIVISIONS}/></Field>
    </div>
  );
}

// ── Photo uploader component ──────────────────────────────────────
function PhotoUploader({ photos, onChange }) {
  const ref = useRef();
  const handleFiles = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        onChange(prev => [...(prev||[]), { name: file.name, data: ev.target.result }]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };
  const remove = (i) => onChange(prev => prev.filter((_,idx)=>idx!==i));
  return (
    <div className="space-y-2">
      <button type="button" onClick={()=>ref.current.click()} className="flex items-center gap-2 text-xs font-medium text-emerald-700 border border-emerald-300 bg-emerald-50 px-3 py-2 rounded-lg hover:bg-emerald-100 transition-colors">
        📷 Upload Activity Photos
      </button>
      <input ref={ref} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles}/>
      {photos && photos.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {photos.map((p,i) => (
            <div key={i} className="relative group">
              <img src={p.data} alt={p.name} className="w-20 h-20 object-cover rounded-xl border border-slate-200"/>
              <button onClick={()=>remove(i)} className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 text-white rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">×</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── File uploader (for worksheet) ─────────────────────────────────
function FileUploader({ file, onChange, label="Upload Worksheet" }) {
  const ref = useRef();
  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = (ev) => onChange({ name: f.name, data: ev.target.result, type: f.type });
    reader.readAsDataURL(f);
    e.target.value = "";
  };
  return (
    <div className="space-y-1.5">
      <button type="button" onClick={()=>ref.current.click()} className="flex items-center gap-2 text-xs font-medium text-teal-700 border border-teal-300 bg-teal-50 px-3 py-2 rounded-lg hover:bg-teal-100 transition-colors">
        📎 {label}
      </button>
      <input ref={ref} type="file" accept=".pdf,.doc,.docx,image/*" className="hidden" onChange={handleFile}/>
      {file && (
        <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
          <span>📄</span>
          <span className="flex-1 truncate">{file.name}</span>
          <button onClick={()=>onChange(null)} className="text-rose-400 hover:text-rose-600 font-bold">×</button>
        </div>
      )}
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────
function Dashboard({ syllabus, experiential, strategies, tasks, assigned }) {
  const recentAll = [
    ...syllabus.map(r     => ({ ...r, type:"Syllabus",     color:"blue"   })),
    ...experiential.map(r => ({ ...r, type:"Experiential", color:"green"  })),
    ...strategies.map(r   => ({ ...r, type:"Strategy",     color:"purple" })),
    ...tasks.map(r        => ({ ...r, type:"Task Report",  color:"amber"  })),
  ].sort((a,b)=>b.id-a.id).slice(0,6);
  const teacherCounts = {};
  [...syllabus,...experiential,...strategies,...tasks].forEach(r=>{
    if(r.teacher) teacherCounts[r.teacher]=(teacherCounts[r.teacher]||0)+1;
  });
  return (
    <div className="space-y-6">
      <div><h2 className="text-lg font-bold text-slate-800">Annual Planning Overview</h2><p className="text-sm text-slate-500">Radiance English Medium School • 2025–26</p></div>
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon="📘" label="Syllabus Reports"   value={syllabus.length}     color="teal"/>
        <StatCard icon="🌱" label="EL Plans"            value={experiential.length} color="purple"/>
        <StatCard icon="💡" label="Strategies Logged"   value={strategies.length}   color="amber"/>
        <StatCard icon="📝" label="Task Reports"         value={tasks.length}        color="rose"/>
      </div>
      {assigned.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-slate-700 mb-2">📋 Assigned Tasks Pending</h3>
          <div className="space-y-2">
            {assigned.filter(a=>a.status!=="Done").map(a=>(
              <div key={a.id} className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 flex items-center justify-between">
                <div><p className="text-xs font-semibold text-indigo-800">{a.taskTitle}</p><p className="text-xs text-indigo-500">→ {a.assignedTo} {a.dueDate && `• Due: ${new Date(a.dueDate).toLocaleDateString("en-IN",{day:"2-digit",month:"short"})}`}</p></div>
                <Badge text={a.priority} color={a.priority==="Urgent"?"rose":a.priority==="High"?"amber":"blue"}/>
              </div>
            ))}
          </div>
        </div>
      )}
      <div>
        <h3 className="text-sm font-bold text-slate-700 mb-2">Teacher Activity</h3>
        <div className="space-y-2">
          {Object.entries(teacherCounts).length===0 && <p className="text-sm text-slate-400 italic">No entries yet.</p>}
          {Object.entries(teacherCounts).sort((a,b)=>b[1]-a[1]).map(([teacher,count])=>(
            <div key={teacher} className="flex items-center gap-3 bg-white rounded-xl p-3 border border-slate-100">
              <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold text-sm">{teacher[0]}</div>
              <span className="text-sm font-medium text-slate-700 flex-1">{teacher}</span>
              <Badge text={`${count} entries`} color="blue"/>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-sm font-bold text-slate-700 mb-2">Recent Entries</h3>
        <div className="space-y-2">
          {recentAll.length===0 && <p className="text-sm text-slate-400 italic">No entries yet.</p>}
          {recentAll.map((r,i)=>(
            <div key={i} className="bg-white rounded-xl p-3 border border-slate-100 flex items-start gap-3">
              <div className="flex flex-col flex-1 gap-0.5">
                <div className="flex items-center gap-2"><span className="text-xs font-semibold text-slate-700">{r.teacher}</span><Badge text={r.type} color={r.color}/></div>
                <span className="text-xs text-slate-500">{r.grade}{r.division&&r.division!=="None"?` Div ${r.division}`:""} • {r.subject||""} • {r.month}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── SYLLABUS COVERAGE ───────────────────────────────────────────
function SyllabusSection({ data, onSave }) {
  const blank = () => emptyForm("syllabus");
  const [form, setForm]           = useState(blank());
  const [showAddForm, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm]   = useState(null);
  const [toast, setToast]         = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [filterTeacher, setFilter]= useState("All");

  const set  = (k,v) => setForm(f=>({...f,[k]:v}));
  const setE = (k,v) => setEditForm(f=>({...f,[k]:v}));

  const pct = (planned, covered) => {
    const p=parseInt(planned), c=parseInt(covered);
    if(!p||isNaN(p)) return null;
    return Math.round((Math.min(c,p)/p)*100);
  };

  const handleAdd = () => {
    if(!form.teacher.trim()) { setToast({msg:"Please enter your name.",type:"error"}); return; }
    if(!form.topicsPlanned||!form.topicsCovered) { setToast({msg:"Please fill chapters/topics planned and covered.",type:"error"}); return; }
    onSave([...data, {...form, teacher:form.teacher.trim(), id:Date.now()}]);
    setForm(blank()); setShowAdd(false);
    setToast({msg:"Syllabus report saved!",type:"success"});
  };
  const handleUpdate = () => {
    if(!editForm.topicsPlanned||!editForm.topicsCovered) { setToast({msg:"Please fill required fields.",type:"error"}); return; }
    onSave(data.map(r=>r.id===editingId?{...editForm}:r));
    setEditingId(null); setEditForm(null);
    setToast({msg:"Entry updated!",type:"success"});
  };
  const handleDelete = () => {
    onSave(data.filter(r=>r.id!==confirmId));
    setConfirmId(null);
    setToast({msg:"Entry deleted.",type:"delete"});
  };

  const formFields = (vals, setFn) => (
    <>
      <BaseFields vals={vals} setFn={setFn}/>
      <Field label="Subject"><Sel value={vals.subject} onChange={v=>setFn("subject",v)} options={SYLLABUS_SUBJECTS}/></Field>
      <Field label="Date of Submission">
        <input type="date" className={inputCls} value={vals.submissionDate} onChange={e=>setFn("submissionDate",e.target.value)}/>
      </Field>
      <Field label="Chapter / Topics Planned">
        <textarea className={textareaCls} rows={2} value={vals.topicsPlanned} onChange={e=>setFn("topicsPlanned",e.target.value)} placeholder="e.g. Chapter 1, 2, 3 or list topics"/>
      </Field>
      <Field label="Chapter / Topics Covered">
        <textarea className={textareaCls} rows={2} value={vals.topicsCovered} onChange={e=>setFn("topicsCovered",e.target.value)} placeholder="e.g. Chapter 1, 2 or topics completed"/>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Starting Date"><input type="date" className={inputCls} value={vals.startDate} onChange={e=>setFn("startDate",e.target.value)}/></Field>
        <Field label="Completion Date"><input type="date" className={inputCls} value={vals.completionDate} onChange={e=>setFn("completionDate",e.target.value)}/></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Worksheet Prepared"><Sel value={vals.worksheetPrepared} onChange={v=>setFn("worksheetPrepared",v)} options={["Yes","No"]}/></Field>
        <Field label="Worksheet Sent"><Sel value={vals.worksheetSent} onChange={v=>setFn("worksheetSent",v)} options={["Yes","No"]}/></Field>
      </div>
      <Field label="Upload Worksheet">
        <FileUploader file={vals.worksheetFile} onChange={f=>setFn("worksheetFile",f)} label="Attach Worksheet (PDF/Image)"/>
      </Field>
      <Field label="Checking Done">
        <Sel value={vals.checkingDone} onChange={v=>setFn("checkingDone",v)} options={CHECKING_OPTIONS}/>
      </Field>
      <Field label="Notes (optional)">
        <textarea className={textareaCls} rows={2} value={vals.notes} onChange={e=>setFn("notes",e.target.value)} placeholder="Any remarks or reasons for gaps..."/>
      </Field>
    </>
  );

  const filtered = (filterTeacher==="All"?data:data.filter(r=>r.teacher===filterTeacher)).slice().reverse();

  return (
    <div className="space-y-4">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
      {confirmId && <ConfirmModal message="Delete this syllabus entry?" onConfirm={handleDelete} onCancel={()=>setConfirmId(null)}/>}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">📘 Syllabus Coverage</h2>
        <button onClick={()=>{setShowAdd(!showAddForm);setEditingId(null);}} className="bg-teal-600 text-white text-sm px-4 py-2 rounded-xl font-medium">{showAddForm?"Cancel":"+ Add Entry"}</button>
      </div>
      {showAddForm && (
        <div className="bg-teal-50 border border-teal-200 rounded-2xl p-4 space-y-3">
          <p className="text-xs font-bold text-teal-700 uppercase tracking-wide">New Monthly Syllabus Report</p>
          {formFields(form, set)}
          <button onClick={handleAdd} className="w-full bg-teal-600 text-white py-2.5 rounded-xl font-semibold text-sm">Save Report</button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500">Filter:</span>
        <select className="text-xs border border-slate-200 rounded-lg px-2 py-1" value={filterTeacher} onChange={e=>setFilter(e.target.value)}>
          <option>All</option>
          {[...new Set(data.map(r=>r.teacher).filter(Boolean))].sort().map(t=><option key={t}>{t}</option>)}
        </select>
      </div>
      <div className="space-y-2">
        {filtered.length===0 && <p className="text-sm text-slate-400 italic text-center py-4">No entries yet.</p>}
        {filtered.map(r=>{
          if(editingId===r.id) return (
            <div key={r.id} className="bg-teal-50 border border-teal-300 rounded-2xl p-4 space-y-3">
              <p className="text-xs font-bold text-teal-700 uppercase tracking-wide">✏️ Editing Entry</p>
              {formFields(editForm, setE)}
              <div className="flex gap-2">
                <button onClick={handleUpdate} className="flex-1 bg-teal-600 text-white py-2 rounded-xl text-sm font-semibold">Save Changes</button>
                <button onClick={()=>{setEditingId(null);setEditForm(null);}} className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-xl text-sm">Cancel</button>
              </div>
            </div>
          );
          const p = pct(r.topicsPlanned, r.topicsCovered);
          return (
            <EntryCard key={r.id} accentColor="blue"
              headerLeft={r.teacher}
              headerRight={<Badge text={r.month} color="blue"/>}
              badges={<><Badge text={r.grade} color="teal"/>{r.division&&r.division!=="None"&&<Badge text={`Div ${r.division}`} color="indigo"/>}<Badge text={r.subject} color="purple"/></>}
              body={
                <div className="text-xs text-slate-600 space-y-1.5">
                  {r.submissionDate&&<p><span className="font-medium">📅 Submitted:</span> {new Date(r.submissionDate).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</p>}
                  <p><span className="font-medium">📋 Planned:</span> {r.topicsPlanned}</p>
                  <p><span className="font-medium">✅ Covered:</span> {r.topicsCovered}</p>
                  {(r.startDate||r.completionDate)&&<p><span className="font-medium">🗓 Period:</span> {r.startDate?new Date(r.startDate).toLocaleDateString("en-IN",{day:"2-digit",month:"short"}):"—"} → {r.completionDate?new Date(r.completionDate).toLocaleDateString("en-IN",{day:"2-digit",month:"short"}):"—"}</p>}
                  <div className="flex gap-3 flex-wrap">
                    <span className={r.worksheetPrepared==="Yes"?"text-emerald-600":"text-slate-400"}>📝 Prepared: {r.worksheetPrepared}</span>
                    <span className={r.worksheetSent==="Yes"?"text-emerald-600":"text-slate-400"}>📤 Sent: {r.worksheetSent}</span>
                  </div>
                  {r.worksheetFile&&(
                    <a href={r.worksheetFile.data} download={r.worksheetFile.name} className="inline-flex items-center gap-1 text-xs text-teal-600 underline">📎 {r.worksheetFile.name}</a>
                  )}
                  {r.checkingDone&&<p><span className="font-medium">🔍 Checking:</span> {r.checkingDone}</p>}
                  {r.notes&&<p className="text-slate-400 italic">{r.notes}</p>}
                  {p!==null&&(
                    <div className="pt-1">
                      <div className="flex justify-between text-xs text-slate-500 mb-1"><span>Coverage</span><span>{p}%</span></div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${p>=80?"bg-emerald-500":p>=50?"bg-amber-400":"bg-rose-400"}`} style={{width:`${p}%`}}/></div>
                    </div>
                  )}
                </div>
              }
              onEdit={()=>{setEditingId(r.id);setEditForm({...r});}}
              onDelete={()=>setConfirmId(r.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── EXPERIENTIAL LEARNING ───────────────────────────────────────
function ExperientialSection({ data, onSave }) {
  const blank = () => emptyForm("experiential");
  const [form, setForm]           = useState(blank());
  const [showAddForm, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm]   = useState(null);
  const [toast, setToast]         = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const set  = (k,v) => setForm(f=>({...f,[k]:v}));
  const setE = (k,v) => setEditForm(f=>({...f,[k]:v}));

  const handleAdd = () => {
    if(!form.teacher.trim()) { setToast({msg:"Please enter your name.",type:"error"}); return; }
    if(!form.topic||!form.activity) { setToast({msg:"Please fill chapter/topic and activity.",type:"error"}); return; }
    onSave([...data, {...form, teacher:form.teacher.trim(), id:Date.now()}]);
    setForm(blank()); setShowAdd(false);
    setToast({msg:"EL plan saved!",type:"success"});
  };
  const handleUpdate = () => {
    if(!editForm.topic||!editForm.activity) { setToast({msg:"Please fill required fields.",type:"error"}); return; }
    onSave(data.map(r=>r.id===editingId?{...editForm}:r));
    setEditingId(null); setEditForm(null);
    setToast({msg:"Entry updated!",type:"success"});
  };
  const handleDelete = () => {
    onSave(data.filter(r=>r.id!==confirmId));
    setConfirmId(null);
    setToast({msg:"Entry deleted.",type:"delete"});
  };

  const formFields = (vals, setFn) => (
    <>
      <BaseFields vals={vals} setFn={setFn}/>
      <Field label="Subject"><Sel value={vals.subject} onChange={v=>setFn("subject",v)} options={SUBJECTS}/></Field>
      <Field label="Chapter / Topic">
        <input className={inputCls} value={vals.topic} onChange={e=>setFn("topic",e.target.value)} placeholder="e.g. Chapter 3 – Plants and Photosynthesis"/>
      </Field>
      <Field label="Experiential Activity">
        <textarea className={textareaCls} rows={3} value={vals.activity} onChange={e=>setFn("activity",e.target.value)} placeholder="Describe the hands-on activity..."/>
      </Field>
      <Field label="Materials Needed">
        <textarea className={textareaCls} rows={2} value={vals.materials} onChange={e=>setFn("materials",e.target.value)} placeholder="e.g. seeds, soil, pots..."/>
      </Field>
      <Field label="Expected Outcome">
        <textarea className={textareaCls} rows={2} value={vals.outcome} onChange={e=>setFn("outcome",e.target.value)} placeholder="What students will learn..."/>
      </Field>
      <Field label="Activity Photos">
        <PhotoUploader photos={vals.photos||[]} onChange={updater=>{
          const current = vals.photos||[];
          const next = typeof updater==="function"?updater(current):updater;
          setFn("photos",next);
        }}/>
      </Field>
    </>
  );

  return (
    <div className="space-y-4">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
      {confirmId && <ConfirmModal message="Delete this EL plan?" onConfirm={handleDelete} onCancel={()=>setConfirmId(null)}/>}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">🌱 Experiential Learning</h2>
        <button onClick={()=>{setShowAdd(!showAddForm);setEditingId(null);}} className="bg-emerald-600 text-white text-sm px-4 py-2 rounded-xl font-medium">{showAddForm?"Cancel":"+ Add Plan"}</button>
      </div>
      {showAddForm && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
          <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">New EL Activity Plan</p>
          {formFields(form, set)}
          <button onClick={handleAdd} className="w-full bg-emerald-600 text-white py-2.5 rounded-xl font-semibold text-sm">Save Plan</button>
        </div>
      )}
      <div className="space-y-2">
        {data.length===0 && <p className="text-sm text-slate-400 italic text-center py-4">No EL plans yet.</p>}
        {data.slice().reverse().map(r=>{
          if(editingId===r.id) return (
            <div key={r.id} className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 space-y-3">
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">✏️ Editing EL Plan</p>
              {formFields(editForm, setE)}
              <div className="flex gap-2">
                <button onClick={handleUpdate} className="flex-1 bg-emerald-600 text-white py-2 rounded-xl text-sm font-semibold">Save Changes</button>
                <button onClick={()=>{setEditingId(null);setEditForm(null);}} className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-xl text-sm">Cancel</button>
              </div>
            </div>
          );
          return (
            <EntryCard key={r.id} accentColor="green"
              headerLeft={r.teacher}
              headerRight={<Badge text={r.month} color="green"/>}
              badges={<><Badge text={r.grade} color="blue"/>{r.division&&r.division!=="None"&&<Badge text={`Div ${r.division}`} color="indigo"/>}<Badge text={r.subject} color="purple"/></>}
              body={
                <div className="text-xs text-slate-600 space-y-1.5">
                  <p className="text-sm font-medium text-emerald-700">📌 {r.topic}</p>
                  <p><span className="font-medium">Activity:</span> {r.activity}</p>
                  {r.materials&&<p><span className="font-medium">Materials:</span> {r.materials}</p>}
                  {r.outcome&&<p><span className="font-medium">Outcome:</span> {r.outcome}</p>}
                  {r.photos&&r.photos.length>0&&(
                    <div>
                      <p className="font-medium text-slate-500 mb-1">📷 Photos ({r.photos.length})</p>
                      <div className="flex flex-wrap gap-1.5">
                        {r.photos.map((p,i)=><img key={i} src={p.data} alt={p.name} className="w-16 h-16 object-cover rounded-lg border border-slate-200"/>)}
                      </div>
                    </div>
                  )}
                </div>
              }
              onEdit={()=>{setEditingId(r.id);setEditForm({...r});}}
              onDelete={()=>setConfirmId(r.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── STRATEGIES ──────────────────────────────────────────────────
function StrategiesSection({ data, onSave }) {
  const blank = () => emptyForm("strategies");
  const [form, setForm]           = useState(blank());
  const [showAddForm, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm]   = useState(null);
  const [toast, setToast]         = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const set  = (k,v) => setForm(f=>({...f,[k]:v}));
  const setE = (k,v) => setEditForm(f=>({...f,[k]:v}));

  const handleAdd = () => {
    if(!form.teacher.trim()) { setToast({msg:"Please enter your name.",type:"error"}); return; }
    if(!form.strategy) { setToast({msg:"Please name the strategy.",type:"error"}); return; }
    onSave([...data, {...form, teacher:form.teacher.trim(), id:Date.now()}]);
    setForm(blank()); setShowAdd(false);
    setToast({msg:"Strategy saved!",type:"success"});
  };
  const handleUpdate = () => {
    if(!editForm.strategy) { setToast({msg:"Please name the strategy.",type:"error"}); return; }
    onSave(data.map(r=>r.id===editingId?{...editForm}:r));
    setEditingId(null); setEditForm(null);
    setToast({msg:"Entry updated!",type:"success"});
  };
  const handleDelete = () => {
    onSave(data.filter(r=>r.id!==confirmId));
    setConfirmId(null);
    setToast({msg:"Entry deleted.",type:"delete"});
  };

  const formFields = (vals, setFn) => (
    <>
      <BaseFields vals={vals} setFn={setFn}/>
      <Field label="Subject"><Sel value={vals.subject} onChange={v=>setFn("subject",v)} options={SUBJECTS}/></Field>
      <Field label="Strategy Name"><input className={inputCls} value={vals.strategy} onChange={e=>setFn("strategy",e.target.value)} placeholder="e.g. Think-Pair-Share, Jigsaw..."/></Field>
      <Field label="How it was applied"><textarea className={textareaCls} rows={3} value={vals.description} onChange={e=>setFn("description",e.target.value)} placeholder="How you used this in class..."/></Field>
      <Field label="Student Response"><textarea className={textareaCls} rows={2} value={vals.studentResponse} onChange={e=>setFn("studentResponse",e.target.value)} placeholder="Was it effective?"/></Field>
    </>
  );

  return (
    <div className="space-y-4">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
      {confirmId && <ConfirmModal message="Delete this strategy entry?" onConfirm={handleDelete} onCancel={()=>setConfirmId(null)}/>}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">💡 New Strategies</h2>
        <button onClick={()=>{setShowAdd(!showAddForm);setEditingId(null);}} className="bg-amber-500 text-white text-sm px-4 py-2 rounded-xl font-medium">{showAddForm?"Cancel":"+ Add Strategy"}</button>
      </div>
      {showAddForm && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
          <p className="text-xs font-bold text-amber-700 uppercase tracking-wide">Log a New Teaching Strategy</p>
          {formFields(form, set)}
          <button onClick={handleAdd} className="w-full bg-amber-500 text-white py-2.5 rounded-xl font-semibold text-sm">Save Strategy</button>
        </div>
      )}
      <div className="space-y-2">
        {data.length===0 && <p className="text-sm text-slate-400 italic text-center py-4">No strategies logged yet.</p>}
        {data.slice().reverse().map(r=>{
          if(editingId===r.id) return (
            <div key={r.id} className="bg-amber-50 border border-amber-300 rounded-2xl p-4 space-y-3">
              <p className="text-xs font-bold text-amber-700 uppercase tracking-wide">✏️ Editing Strategy</p>
              {formFields(editForm, setE)}
              <div className="flex gap-2">
                <button onClick={handleUpdate} className="flex-1 bg-amber-500 text-white py-2 rounded-xl text-sm font-semibold">Save Changes</button>
                <button onClick={()=>{setEditingId(null);setEditForm(null);}} className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-xl text-sm">Cancel</button>
              </div>
            </div>
          );
          return (
            <EntryCard key={r.id} accentColor="amber"
              headerLeft={r.teacher}
              headerRight={<Badge text={r.month} color="amber"/>}
              badges={<><Badge text={r.grade} color="blue"/>{r.division&&r.division!=="None"&&<Badge text={`Div ${r.division}`} color="indigo"/>}<Badge text={r.subject} color="purple"/></>}
              body={
                <div className="text-xs text-slate-600 space-y-1">
                  <p className="text-sm font-semibold text-amber-700">💡 {r.strategy}</p>
                  {r.description&&<p><span className="font-medium">Applied:</span> {r.description}</p>}
                  {r.studentResponse&&<p><span className="font-medium">Response:</span> {r.studentResponse}</p>}
                </div>
              }
              onEdit={()=>{setEditingId(r.id);setEditForm({...r});}}
              onDelete={()=>setConfirmId(r.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── TASK REPORTS ────────────────────────────────────────────────
function TasksSection({ data, onSave, assigned, onSaveAssigned }) {
  const blank = () => emptyForm("tasks");
  const blankA = () => emptyForm("assigned");

  const [activeSubTab, setActiveSubTab] = useState("teacher"); // "teacher" | "admin"
  const [form, setForm]           = useState(blank());
  const [showAddForm, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm]   = useState(null);
  const [toast, setToast]         = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  // Admin assign form
  const [aForm, setAForm]         = useState(blankA());
  const [showAForm, setShowAForm] = useState(false);
  const [aConfirmId, setAConfirmId]= useState(null);

  const set  = (k,v) => setForm(f=>({...f,[k]:v}));
  const setE = (k,v) => setEditForm(f=>({...f,[k]:v}));
  const setA = (k,v) => setAForm(f=>({...f,[k]:v}));

  const statusColor = { "Completed":"green","In Progress":"amber","Pending":"rose" };

  const handleAdd = () => {
    if(!form.teacher.trim()) { setToast({msg:"Please enter your name.",type:"error"}); return; }
    if(!form.taskTitle) { setToast({msg:"Please enter task title.",type:"error"}); return; }
    onSave([...data, {...form, teacher:form.teacher.trim(), id:Date.now()}]);
    setForm(blank()); setShowAdd(false);
    setToast({msg:"Task report saved!",type:"success"});
  };
  const handleUpdate = () => {
    if(!editForm.taskTitle) { setToast({msg:"Please enter task title.",type:"error"}); return; }
    onSave(data.map(r=>r.id===editingId?{...editForm}:r));
    setEditingId(null); setEditForm(null);
    setToast({msg:"Entry updated!",type:"success"});
  };
  const handleDelete = () => {
    onSave(data.filter(r=>r.id!==confirmId));
    setConfirmId(null);
    setToast({msg:"Entry deleted.",type:"delete"});
  };

  const handleAssign = () => {
    if(!aForm.assignedTo||!aForm.taskTitle) { setToast({msg:"Please fill assigned teacher and task title.",type:"error"}); return; }
    onSaveAssigned([...assigned, {...aForm, id:Date.now(), status:"Pending", assignedAt:new Date().toISOString()}]);
    setAForm(blankA()); setShowAForm(false);
    setToast({msg:"Task assigned!",type:"success"});
  };
  const handleAssignDelete = () => {
    onSaveAssigned(assigned.filter(r=>r.id!==aConfirmId));
    setAConfirmId(null);
    setToast({msg:"Assignment deleted.",type:"delete"});
  };
  const toggleStatus = (id) => {
    onSaveAssigned(assigned.map(r=>r.id===id?{...r, status:r.status==="Done"?"Pending":"Done"}:r));
  };

  const formFields = (vals, setFn) => (
    <>
      <BaseFields vals={vals} setFn={setFn}/>
      <Field label="Subject"><Sel value={vals.subject} onChange={v=>setFn("subject",v)} options={SUBJECTS}/></Field>
      <Field label="Task / Assignment Title"><input className={inputCls} value={vals.taskTitle} onChange={e=>setFn("taskTitle",e.target.value)} placeholder="e.g. Chapter 3 Worksheet..."/></Field>
      <Field label="Task Details"><textarea className={textareaCls} rows={3} value={vals.taskDetails} onChange={e=>setFn("taskDetails",e.target.value)} placeholder="Describe the task given..."/></Field>
      <Field label="Completion Status"><Sel value={vals.completionStatus} onChange={v=>setFn("completionStatus",v)} options={["Completed","In Progress","Pending"]}/></Field>
      <Field label="Remarks / Student Performance"><textarea className={textareaCls} rows={2} value={vals.remarks} onChange={e=>setFn("remarks",e.target.value)} placeholder="Overall performance, observations..."/></Field>
    </>
  );

  return (
    <div className="space-y-4">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
      {confirmId  && <ConfirmModal message="Delete this task report?"   onConfirm={handleDelete}       onCancel={()=>setConfirmId(null)}/>}
      {aConfirmId && <ConfirmModal message="Delete this assigned task?" onConfirm={handleAssignDelete} onCancel={()=>setAConfirmId(null)}/>}

      <h2 className="text-lg font-bold text-slate-800">📝 Task Reports</h2>

      {/* Sub-tab switcher */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
        <button onClick={()=>setActiveSubTab("teacher")} className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${activeSubTab==="teacher"?"bg-white text-rose-600 shadow-sm":"text-slate-500"}`}>👩‍🏫 Teacher Reports</button>
        <button onClick={()=>setActiveSubTab("admin")}   className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-colors ${activeSubTab==="admin"?"bg-white text-indigo-600 shadow-sm":"text-slate-500"}`}>🏫 Admin Assigned Tasks</button>
      </div>

      {/* ── Teacher Reports tab ── */}
      {activeSubTab==="teacher" && (
        <>
          <div className="flex justify-end">
            <button onClick={()=>{setShowAdd(!showAddForm);setEditingId(null);}} className="bg-rose-500 text-white text-sm px-4 py-2 rounded-xl font-medium">{showAddForm?"Cancel":"+ Add Report"}</button>
          </div>
          {showAddForm && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-3">
              <p className="text-xs font-bold text-rose-700 uppercase tracking-wide">New Task / Assignment Report</p>
              {formFields(form, set)}
              <button onClick={handleAdd} className="w-full bg-rose-500 text-white py-2.5 rounded-xl font-semibold text-sm">Save Report</button>
            </div>
          )}
          <div className="space-y-2">
            {data.length===0 && <p className="text-sm text-slate-400 italic text-center py-4">No task reports yet.</p>}
            {data.slice().reverse().map(r=>{
              if(editingId===r.id) return (
                <div key={r.id} className="bg-rose-50 border border-rose-300 rounded-2xl p-4 space-y-3">
                  <p className="text-xs font-bold text-rose-700 uppercase tracking-wide">✏️ Editing Task Report</p>
                  {formFields(editForm, setE)}
                  <div className="flex gap-2">
                    <button onClick={handleUpdate} className="flex-1 bg-rose-500 text-white py-2 rounded-xl text-sm font-semibold">Save Changes</button>
                    <button onClick={()=>{setEditingId(null);setEditForm(null);}} className="flex-1 border border-slate-200 text-slate-600 py-2 rounded-xl text-sm">Cancel</button>
                  </div>
                </div>
              );
              return (
                <EntryCard key={r.id} accentColor="rose"
                  headerLeft={r.teacher}
                  headerRight={<Badge text={r.month} color="rose"/>}
                  badges={<><Badge text={r.grade} color="blue"/>{r.division&&r.division!=="None"&&<Badge text={`Div ${r.division}`} color="indigo"/>}<Badge text={r.subject} color="purple"/><Badge text={r.completionStatus} color={statusColor[r.completionStatus]}/></>}
                  body={
                    <div className="text-xs text-slate-600 space-y-1">
                      <p className="text-sm font-semibold text-rose-700">📋 {r.taskTitle}</p>
                      {r.taskDetails&&<p><span className="font-medium">Details:</span> {r.taskDetails}</p>}
                      {r.remarks&&<p><span className="font-medium">Remarks:</span> {r.remarks}</p>}
                    </div>
                  }
                  onEdit={()=>{setEditingId(r.id);setEditForm({...r});}}
                  onDelete={()=>setConfirmId(r.id)}
                />
              );
            })}
          </div>
        </>
      )}

      {/* ── Admin Assigned Tasks tab ── */}
      {activeSubTab==="admin" && (
        <>
          <div className="flex justify-end">
            <button onClick={()=>setShowAForm(!showAForm)} className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-xl font-medium">{showAForm?"Cancel":"+ Assign Task"}</button>
          </div>
          {showAForm && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 space-y-3">
              <p className="text-xs font-bold text-indigo-700 uppercase tracking-wide">🏫 Assign Task to Teacher</p>
              <Field label="Assign To (Teacher Name)">
                <input className={inputCls} value={aForm.assignedTo} onChange={e=>setA("assignedTo",e.target.value)} placeholder="Enter teacher's name"/>
              </Field>
              <Field label="Task Title">
                <input className={inputCls} value={aForm.taskTitle} onChange={e=>setA("taskTitle",e.target.value)} placeholder="e.g. Submit monthly planner by Friday"/>
              </Field>
              <Field label="Task Details">
                <textarea className={textareaCls} rows={3} value={aForm.taskDetails} onChange={e=>setA("taskDetails",e.target.value)} placeholder="Describe what the teacher needs to do..."/>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Due Date"><input type="date" className={inputCls} value={aForm.dueDate} onChange={e=>setA("dueDate",e.target.value)}/></Field>
                <Field label="Priority"><Sel value={aForm.priority} onChange={v=>setA("priority",v)} options={["Normal","High","Urgent"]}/></Field>
              </div>
              <button onClick={handleAssign} className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-semibold text-sm">Assign Task</button>
            </div>
          )}
          <div className="space-y-2">
            {assigned.length===0 && <p className="text-sm text-slate-400 italic text-center py-4">No tasks assigned yet.</p>}
            {assigned.slice().reverse().map(a=>(
              <div key={a.id} className={`bg-white border rounded-2xl p-4 space-y-2 ${a.status==="Done"?"border-emerald-100 opacity-70":"border-indigo-100"}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-indigo-800">📋 {a.taskTitle}</p>
                    <p className="text-xs text-indigo-500 mt-0.5">→ {a.assignedTo}</p>
                  </div>
                  <Badge text={a.priority} color={a.priority==="Urgent"?"rose":a.priority==="High"?"amber":"blue"}/>
                </div>
                {a.taskDetails&&<p className="text-xs text-slate-600">{a.taskDetails}</p>}
                <div className="flex items-center gap-2 flex-wrap">
                  {a.dueDate&&<span className="text-xs text-slate-500">📅 Due: {new Date(a.dueDate).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</span>}
                  <Badge text={a.status==="Done"?"✅ Done":"⏳ Pending"} color={a.status==="Done"?"green":"rose"}/>
                </div>
                <div className="flex gap-2 pt-1">
                  <button onClick={()=>toggleStatus(a.id)} className={`text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${a.status==="Done"?"border-slate-200 text-slate-500 bg-slate-50 hover:bg-slate-100":"border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100"}`}>
                    {a.status==="Done"?"↩ Mark Pending":"✅ Mark Done"}
                  </button>
                  <button onClick={()=>setAConfirmId(a.id)} className="flex items-center gap-1 text-xs font-medium text-rose-500 border border-rose-200 bg-rose-50 px-3 py-1.5 rounded-lg hover:bg-rose-100 transition-colors">🗑️ Delete</button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── ALL REPORTS ─────────────────────────────────────────────────
function AllReports({ syllabus, experiential, strategies, tasks }) {
  const [filterTeacher, setFilterTeacher] = useState("All");
  const [filterMonth,   setFilterMonth]   = useState("All");

  const allEntries = [
    ...syllabus.map(r     => ({...r, type:"Syllabus Coverage",    icon:"📘", color:"blue"  })),
    ...experiential.map(r => ({...r, type:"Experiential Learning", icon:"🌱", color:"green" })),
    ...strategies.map(r   => ({...r, type:"Teaching Strategy",    icon:"💡", color:"amber" })),
    ...tasks.map(r        => ({...r, type:"Task Report",           icon:"📝", color:"rose"  })),
  ]
    .filter(r=>filterTeacher==="All"||r.teacher===filterTeacher)
    .filter(r=>filterMonth==="All"||r.month===filterMonth)
    .sort((a,b)=>b.id-a.id);

  const allTeachers = [...new Set([...syllabus,...experiential,...strategies,...tasks].map(r=>r.teacher).filter(Boolean))].sort();

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-slate-800">📊 All Reports</h2>
      <div className="flex gap-2 flex-wrap">
        <select className="text-xs border border-slate-200 rounded-lg px-2 py-1.5" value={filterTeacher} onChange={e=>setFilterTeacher(e.target.value)}>
          <option>All</option>{allTeachers.map(t=><option key={t}>{t}</option>)}
        </select>
        <select className="text-xs border border-slate-200 rounded-lg px-2 py-1.5" value={filterMonth} onChange={e=>setFilterMonth(e.target.value)}>
          <option>All</option>{MONTHS.map(m=><option key={m}>{m}</option>)}
        </select>
        <span className="text-xs text-slate-400 self-center">{allEntries.length} entries</span>
      </div>
      <div className="space-y-2">
        {allEntries.length===0 && <p className="text-sm text-slate-400 italic text-center py-4">No entries match the filter.</p>}
        {allEntries.map((r,i)=>(
          <div key={i} className="bg-white border border-slate-100 rounded-2xl p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-800">{r.icon} {r.type}</span>
              <Badge text={r.month} color={r.color}/>
            </div>
            <div className="flex gap-1.5 flex-wrap text-xs text-slate-500">
              <span>{r.teacher}</span><span className="text-slate-300">•</span>
              <span>{r.grade}</span>
              {r.division&&r.division!=="None"&&<><span className="text-slate-300">•</span><span>Div {r.division}</span></>}
              {r.subject&&<><span className="text-slate-300">•</span><span>{r.subject}</span></>}
            </div>
            {r.type==="Syllabus Coverage"    &&<p className="text-xs text-slate-600">Covered: {r.topicsCovered}</p>}
            {r.type==="Experiential Learning"&&<p className="text-xs text-slate-600">Topic: {r.topic} — {r.activity?.slice(0,60)}{r.activity?.length>60?"...":""}</p>}
            {r.type==="Teaching Strategy"    &&<p className="text-xs text-slate-600">Strategy: {r.strategy}</p>}
            {r.type==="Task Report"          &&<p className="text-xs text-slate-600">{r.taskTitle} — <span className={r.completionStatus==="Completed"?"text-emerald-600":r.completionStatus==="In Progress"?"text-amber-600":"text-rose-500"}>{r.completionStatus}</span></p>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN APP ────────────────────────────────────────────────────
export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [syllabus,     saveSyllabus,     s1] = useStorage(STORAGE_KEYS.syllabus,     []);
  const [experiential, saveExperiential, s2] = useStorage(STORAGE_KEYS.experiential, []);
  const [strategies,   saveStrategies,   s3] = useStorage(STORAGE_KEYS.strategies,   []);
  const [tasks,        saveTasks,        s4] = useStorage(STORAGE_KEYS.tasks,        []);
  const [assigned,     saveAssigned,     s5] = useStorage(STORAGE_KEYS.assigned,     []);
  const loaded = s1&&s2&&s3&&s4&&s5;

  if (!loaded) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center space-y-2"><div className="text-3xl animate-pulse">📚</div><p className="text-sm text-slate-500">Loading Radiance Planner...</p></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="bg-gradient-to-r from-teal-700 to-teal-500 text-white px-4 pt-6 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-xl">🏫</div>
          <div><h1 className="font-bold text-base leading-tight">Radiance EMS</h1><p className="text-xs text-teal-100">Annual Teacher Planning & Reports</p></div>
        </div>
      </div>
      <div className="bg-white border-b border-slate-100 px-3 py-2 flex gap-1 overflow-x-auto sticky top-0 z-10">
        {TABS.map(tab=>(
          <button key={tab.id} onClick={()=>setActiveTab(tab.id)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${activeTab===tab.id?"bg-teal-600 text-white":"text-slate-500 hover:bg-slate-100"}`}>
            <span>{tab.icon}</span><span className="whitespace-nowrap">{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="p-4 max-w-2xl mx-auto pb-10">
        {activeTab==="dashboard"    && <Dashboard     syllabus={syllabus} experiential={experiential} strategies={strategies} tasks={tasks} assigned={assigned}/>}
        {activeTab==="syllabus"     && <SyllabusSection     data={syllabus}     onSave={saveSyllabus}/>}
        {activeTab==="experiential" && <ExperientialSection data={experiential} onSave={saveExperiential}/>}
        {activeTab==="strategies"   && <StrategiesSection   data={strategies}   onSave={saveStrategies}/>}
        {activeTab==="tasks"        && <TasksSection        data={tasks} onSave={saveTasks} assigned={assigned} onSaveAssigned={saveAssigned}/>}
        {activeTab==="view-all"     && <AllReports syllabus={syllabus} experiential={experiential} strategies={strategies} tasks={tasks}/>}
      </div>
    </div>
  );
}
