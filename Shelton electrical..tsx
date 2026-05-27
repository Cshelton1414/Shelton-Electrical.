import { useState, useEffect, useRef, useCallback } from "react";
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// ── Supabase config ───────────────────────────────────────────────────────────
const SUPA_URL = "https://njygrcamqqzduzglqoov.supabase.co";
const SUPA_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qeWdyY2FtcXF6ZHV6Z2xxb292Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk5MTA0MDUsImV4cCI6MjA5NTQ4NjQwNX0.jeG248KDdwGmYWuCBPCWl90jRJCQYquJOO6gyvMMFSc";
const supabase = createClient(SUPA_URL, SUPA_KEY);

async function sbGet(table) {
  const { data, error } = await supabase.from(table).select("*");
  if (error) throw error;
  return data;
}
async function sbUpsert(table, body) {
  const { error } = await supabase.from(table).upsert(body, { onConflict: "id" });
  if (error) throw error;
}
async function sbUpsertKey(table, body) {
  const { error } = await supabase.from(table).upsert(body, { onConflict: "key" });
  if (error) throw error;
}
async function sbDelete(table, id) {
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) throw error;
}

// ── Image map ─────────────────────────────────────────────────────────────────
const IMG = {
  "cat6":"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=320&q=75",
  "cat5":"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=320&q=75",
  "fiber":"https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=320&q=75",
  "conduit":"https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=320&q=75",
  "pull string":"https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=320&q=75",
  "romex":"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=320&q=75",
  "wire nut":"https://images.unsplash.com/photo-1581092921461-7031e4bfb83e?w=320&q=75",
  "junction":"https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=320&q=75",
  "camera":"https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=320&q=75",
  "nvr":"https://images.unsplash.com/photo-1600267204091-5c1ab8b10c02?w=320&q=75",
  "switch":"https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=320&q=75",
  "patch":"https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=320&q=75",
  "keystone":"https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=320&q=75",
  "staple":"https://images.unsplash.com/photo-1581092921461-7031e4bfb83e?w=320&q=75",
  "default":"https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=320&q=75",
};
function getImg(name) {
  const n = (name||"").toLowerCase();
  for (const k of Object.keys(IMG)) { if (n.includes(k)) return IMG[k]; }
  return IMG.default;
}

const DEFAULT_SUPPLIES = [
  {id:1,name:"Cat6 Cable",unit:"reels",qty:0,img:IMG["cat6"]},
  {id:2,name:"Cat5e Cable",unit:"reels",qty:0,img:IMG["cat5"]},
  {id:3,name:"Multimode Fiber",unit:"reels",qty:0,img:IMG["fiber"]},
  {id:4,name:"Singlemode Fiber",unit:"reels",qty:0,img:IMG["fiber"]},
  {id:5,name:"Conduit 1/2\"",unit:"sticks",qty:0,img:IMG["conduit"]},
  {id:6,name:"Conduit 3/4\"",unit:"sticks",qty:0,img:IMG["conduit"]},
  {id:7,name:"Pull String",unit:"spools",qty:0,img:IMG["pull string"]},
  {id:8,name:"12/2 Romex",unit:"reels",qty:0,img:IMG["romex"]},
  {id:9,name:"Wire Nuts",unit:"bags",qty:0,img:IMG["wire nut"]},
  {id:10,name:"Junction Boxes",unit:"boxes",qty:0,img:IMG["junction"]},
  {id:11,name:"IP Cameras",unit:"units",qty:0,img:IMG["camera"]},
  {id:12,name:"NVR Units",unit:"units",qty:0,img:IMG["nvr"]},
  {id:13,name:"Network Switches",unit:"units",qty:0,img:IMG["switch"]},
  {id:14,name:"Keystone Jacks",unit:"bags",qty:0,img:IMG["keystone"]},
  {id:15,name:"Patch Panels",unit:"units",qty:0,img:IMG["patch"]},
  {id:16,name:"Cable Staples",unit:"boxes",qty:0,img:IMG["staple"]},
];

const DEFAULT_JOBS = [
  {id:1,name:"Graves County High School",location:"Graves County, KY",dueDate:"",jobType:"Security Camera",drops:[],jobSupplies:[],jobNeeds:[],mapImages:[],notes:""},
  {id:2,name:"Lyon County High School",location:"Lyon County, KY",dueDate:"",jobType:"Security Camera",drops:[],jobSupplies:[],jobNeeds:[],mapImages:[],notes:""},
  {id:3,name:"Crittenden County High School",location:"Crittenden County, KY",dueDate:"",jobType:"Security Camera",drops:[],jobSupplies:[],jobNeeds:[],mapImages:[],notes:""},
];

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [jobs, setJobs]           = useState([]);
  const [supplies, setSupplies]   = useState([]);
  const [needToGet, setNeedToGet] = useState([]);
  const [needToBring, setNeedToBring] = useState([]);
  const [needToDo, setNeedToDo]   = useState([]);
  const [loading, setLoading]     = useState(true);
  const [syncing, setSyncing]     = useState(false);
  const [error, setError]         = useState(null);
  const [tab, setTab]             = useState("Dashboard");
  const [activeJobId, setActiveJobId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [search, setSearch]       = useState("");
  const pollRef = useRef(null);

  // ── Load all data from Supabase ──
  const loadAll = useCallback(async (silent=false) => {
    if (!silent) setLoading(true);
    try {
      const [jobRows, globalRows] = await Promise.all([
        sbGet("jobs"),
        sbGet("global_data"),
      ]);

      if (Array.isArray(jobRows)) {
        if (jobRows.length === 0) {
          // First time — seed default jobs
          for (const j of DEFAULT_JOBS) {
            await sbUpsert("jobs", { id: j.id, data: j });
          }
          setJobs(DEFAULT_JOBS);
        } else {
          setJobs(jobRows.map(r => r.data).sort((a,b) => a.id - b.id));
        }
      }

      if (Array.isArray(globalRows)) {
        const find = (key, def) => {
          const row = globalRows.find(r => r.key === key);
          return row ? row.data : def;
        };
        const sup = find("supplies", null);
        if (!sup || sup.length === 0) {
          await sbUpsertKey("global_data", { key:"supplies", data: DEFAULT_SUPPLIES });
          setSupplies(DEFAULT_SUPPLIES);
        } else {
          setSupplies(sup);
        }
        setNeedToGet(find("needToGet", []));
        setNeedToBring(find("needToBring", []));
        setNeedToDo(find("needToDo", []));
      }
      setError(null);
    } catch (e) {
      console.error(e);
      setError("Could not connect to Supabase. Make sure your tables exist — run the SQL setup in Supabase SQL Editor.");
    }
    if (!silent) setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
    // Poll every 8 seconds for live updates
    pollRef.current = setInterval(() => loadAll(true), 8000);
    return () => clearInterval(pollRef.current);
  }, [loadAll]);

  // ── Save helpers ──
  const saveJob = async (job) => {
    setSyncing(true);
    try { await sbUpsert("jobs", { id: job.id, data: job }); } catch(e) { console.error("saveJob error:", e); }
    setSyncing(false);
  };
  const saveGlobal = async (key, val) => {
    setSyncing(true);
    try { await sbUpsertKey("global_data", { key, data: val }); } catch(e) { console.error("saveGlobal error:", e); }
    setSyncing(false);
  };

  const updateJob = async (id, patch) => {
    const updated = jobs.map(j => j.id===id ? {...j,...(typeof patch==="function"?patch(j):patch)} : j);
    setJobs(updated);
    const job = updated.find(j => j.id===id);
    await saveJob(job);
  };

  const updateSupplies = async (val) => {
    const next = typeof val==="function" ? val(supplies) : val;
    setSupplies(next); await saveGlobal("supplies", next);
  };
  const updateNeedToGet = async (val) => {
    const next = typeof val==="function" ? val(needToGet) : val;
    setNeedToGet(next); await saveGlobal("needToGet", next);
  };
  const updateNeedToBring = async (val) => {
    const next = typeof val==="function" ? val(needToBring) : val;
    setNeedToBring(next); await saveGlobal("needToBring", next);
  };
  const updateNeedToDo = async (val) => {
    const next = typeof val==="function" ? val(needToDo) : val;
    setNeedToDo(next); await saveGlobal("needToDo", next);
  };

  const addJob = async (job) => {
    setJobs(prev => [...prev, job]);
    await saveJob(job);
  };
  const deleteJob = async (id) => {
    setJobs(prev => prev.filter(j => j.id!==id));
    await sbDelete("jobs", id);
  };

  const openJob = (id) => { setActiveJobId(id); setTab("Jobs"); setSearch(""); };

  const data = { jobs, globalSupplies:supplies, globalNeedToGet:needToGet, globalNeedToBring:needToBring, globalNeedToDo:needToDo };
  const listUpdaters = { globalNeedToGet:updateNeedToGet, globalNeedToBring:updateNeedToBring, globalNeedToDo:updateNeedToDo };

  const filteredJobs = jobs.filter(j =>
    j.name.toLowerCase().includes(search.toLowerCase()) ||
    (j.location||"").toLowerCase().includes(search.toLowerCase())
  );

  const TABS = ["Dashboard","Jobs","Supplies","Lists","AI Assistant"];
  const pendingLists = needToGet.filter(i=>!i.done).length + needToBring.filter(i=>!i.done).length + needToDo.filter(i=>!i.done).length;

  if (loading) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:"#080c10",flexDirection:"column",gap:16}}>
      <div style={{width:44,height:44,borderRadius:11,background:"linear-gradient(145deg,#f5a800,#c45000)",display:"flex",alignItems:"center",justifyContent:"center",animation:"glow 1.5s ease-in-out infinite"}}>
        <svg width="22" height="22" fill="white" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
      </div>
      <div style={{color:"#f5a800",fontSize:14,fontWeight:600,fontFamily:"'DM Sans','Segoe UI',sans-serif"}}>Connecting to Shelton Electrical…</div>
      <style>{`@keyframes glow{0%,100%{box-shadow:0 0 8px rgba(245,168,0,0.3)}50%{box-shadow:0 0 24px rgba(245,168,0,0.7)}}`}</style>
    </div>
  );

  if (error) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",background:"#080c10",flexDirection:"column",gap:12,fontFamily:"'DM Sans','Segoe UI',sans-serif"}}>
      <div style={{fontSize:32}}>⚠️</div>
      <div style={{color:"#ef4444",fontSize:15,fontWeight:600}}>{error}</div>
      <button onClick={()=>loadAll()} style={{background:"#f5a800",border:"none",borderRadius:8,color:"white",padding:"9px 20px",cursor:"pointer",fontWeight:700,fontSize:13}}>Retry</button>
    </div>
  );

  return (
    <div style={{display:"flex",height:"100vh",background:"#080c10",color:"#dde4ed",fontFamily:"'DM Sans','Segoe UI',sans-serif",overflow:"hidden"}}>
      <style>{`
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-track{background:#06090d}
        ::-webkit-scrollbar-thumb{background:#1e2a3a;border-radius:3px}
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        @keyframes pulse{0%,80%,100%{transform:scale(0.55);opacity:0.4}40%{transform:scale(1);opacity:1}}
        @keyframes glow{0%,100%{box-shadow:0 0 8px rgba(245,168,0,0.2)}50%{box-shadow:0 0 18px rgba(245,168,0,0.5)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        .card:hover{border-color:rgba(245,168,0,0.4)!important;transform:translateY(-2px);box-shadow:0 8px 28px rgba(0,0,0,0.4)!important}
        .navbtn:hover{background:rgba(245,168,0,0.06)!important;color:#c8a84b!important}
        input,textarea,select{font-family:inherit}
      `}</style>

      {/* Sidebar */}
      <aside style={{width:sidebarOpen?238:58,minWidth:sidebarOpen?238:58,background:"#05080c",borderRight:"1px solid #141e2b",display:"flex",flexDirection:"column",transition:"width 0.22s ease",overflow:"hidden",flexShrink:0}}>
        <div style={{padding:"16px 12px 13px",borderBottom:"1px solid #141e2b",display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:9,background:"linear-gradient(145deg,#f5a800,#c45000)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,animation:"glow 3s ease-in-out infinite"}}>
            <svg width="18" height="18" fill="white" viewBox="0 0 24 24"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
          </div>
          {sidebarOpen && <div><div style={{fontWeight:900,fontSize:13,letterSpacing:"0.09em",color:"#f5a800",lineHeight:1.1}}>SHELTON</div><div style={{fontSize:9.5,color:"#3a5068",letterSpacing:"0.12em",fontWeight:600}}>ELECTRICAL PRODUCTS</div></div>}
          <button onClick={()=>setSidebarOpen(o=>!o)} style={{marginLeft:"auto",background:"none",border:"none",color:"#3a5068",cursor:"pointer",padding:4,borderRadius:5,flexShrink:0,lineHeight:0}}>
            <svg width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
          </button>
        </div>

        {sidebarOpen && (
          <div style={{padding:"10px 12px 0"}}>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search jobs…" style={{width:"100%",background:"#0d1520",border:"1px solid #1e2a3a",borderRadius:7,color:"#8a9db5",padding:"6px 10px",fontSize:12,outline:"none"}}/>
          </div>
        )}

        <nav style={{padding:"8px 7px",flex:1,overflow:"auto"}}>
          {TABS.map(t=>(
            <button key={t} className="navbtn" onClick={()=>{setTab(t);if(t!=="Jobs")setActiveJobId(null);}} style={{display:"flex",alignItems:"center",gap:9,width:"100%",padding:"9px 9px",borderRadius:8,border:"none",cursor:"pointer",background:tab===t&&!activeJobId?"rgba(245,168,0,0.09)":"none",color:tab===t&&!activeJobId?"#f5a800":"#4a6070",fontSize:13,fontWeight:tab===t&&!activeJobId?700:400,marginBottom:2,transition:"all 0.12s",textAlign:"left",whiteSpace:"nowrap"}}>
              <span style={{fontSize:14,flexShrink:0,width:18,textAlign:"center"}}>{t==="Dashboard"?"⊞":t==="Jobs"?"📁":t==="Supplies"?"📦":t==="Lists"?"📋":"✦"}</span>
              {sidebarOpen && t}
              {sidebarOpen && t==="Lists" && pendingLists>0 && <span style={{marginLeft:"auto",fontSize:10,background:"rgba(245,168,0,0.15)",color:"#f5a800",padding:"1px 7px",borderRadius:9,fontWeight:700}}>{pendingLists}</span>}
            </button>
          ))}
          {sidebarOpen && (
            <div style={{marginTop:16}}>
              <div style={{fontSize:9.5,color:"#1e2a3a",textTransform:"uppercase",letterSpacing:"0.1em",padding:"0 9px",marginBottom:7,fontWeight:700}}>Active Jobs</div>
              {(search?filteredJobs:jobs).map(j=>{
                const tot=j.drops?.length||0,ran=j.drops?.filter(d=>d.ran).length||0;
                const pct=tot?Math.round(ran/tot*100):0;
                const overdue=j.dueDate&&new Date(j.dueDate)<new Date();
                return (
                  <button key={j.id} onClick={()=>openJob(j.id)} style={{display:"flex",alignItems:"center",gap:8,width:"100%",padding:"7px 9px",borderRadius:7,border:"none",cursor:"pointer",background:activeJobId===j.id?"rgba(245,168,0,0.07)":"none",color:activeJobId===j.id?"#f5a800":"#4a6070",fontSize:12,marginBottom:1,textAlign:"left",whiteSpace:"nowrap",overflow:"hidden",transition:"all 0.1s"}}>
                    <div style={{width:7,height:7,borderRadius:"50%",flexShrink:0,background:pct===100?"#10b981":pct>0?"#f5a800":overdue?"#ef4444":"#1e2a3a"}}/>
                    <span style={{overflow:"hidden",textOverflow:"ellipsis",flex:1}}>{j.name}</span>
                    {overdue&&<span style={{fontSize:9,color:"#ef4444",flexShrink:0}}>!</span>}
                  </button>
                );
              })}
              {search&&filteredJobs.length===0&&<div style={{fontSize:11,color:"#1e2a3a",padding:"6px 9px"}}>No matches</div>}
            </div>
          )}
        </nav>

        {sidebarOpen && (
          <div style={{padding:"10px 14px",borderTop:"1px solid #141e2b"}}>
            <div style={{fontSize:10,color:"#2a3e52",lineHeight:1.5}}>
              <div style={{fontWeight:600,color:"#3a5068"}}>Shelton Electrical Products, LLC</div>
              <div>Paducah, KY 42003</div>
              <div>(270) 519-2358</div>
              <div style={{marginTop:4,fontSize:9,color:"#1e2a3a"}}>Internal Use Only</div>
            </div>
          </div>
        )}
      </aside>

      {/* Main */}
      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        <header style={{padding:"12px 24px",borderBottom:"1px solid #141e2b",background:"#05080c",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
          <div>
            <h1 style={{margin:0,fontSize:18,fontWeight:800,color:"#dde4ed",letterSpacing:"-0.01em"}}>
              {activeJobId ? jobs.find(j=>j.id===activeJobId)?.name : tab}
            </h1>
            <p style={{margin:0,fontSize:11,color:"#3a5068"}}>
              {activeJobId ? (jobs.find(j=>j.id===activeJobId)?.location||"") + " · Shelton Electrical" : new Date().toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
            </p>
          </div>
          <div style={{display:"flex",gap:10,alignItems:"center"}}>
            {activeJobId&&<button onClick={()=>setActiveJobId(null)} style={{background:"none",border:"1px solid #1e2a3a",borderRadius:7,color:"#4a6070",padding:"5px 13px",cursor:"pointer",fontSize:12}}>← All Jobs</button>}
            {syncing && <div style={{width:14,height:14,border:"2px solid #f5a800",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>}
            <div style={{fontSize:11,color:"#10b981",background:"rgba(16,185,129,0.07)",border:"1px solid rgba(16,185,129,0.2)",padding:"4px 13px",borderRadius:20,fontWeight:700,letterSpacing:"0.04em"}}>● LIVE</div>
          </div>
        </header>

        <main style={{flex:1,overflow:"auto",padding:24}}>
          {tab==="Dashboard"    && <Dashboard data={data} openJob={openJob} setTab={setTab}/>}
          {tab==="Jobs"&&!activeJobId && <JobsList jobs={jobs} addJob={addJob} deleteJob={deleteJob} openJob={openJob}/>}
          {tab==="Jobs"&& activeJobId && <JobDetail job={jobs.find(j=>j.id===activeJobId)} updateJob={updateJob} globalSupplies={supplies}/>}
          {tab==="Supplies"     && <Supplies supplies={supplies} updateSupplies={updateSupplies}/>}
          {tab==="Lists"        && <Lists needToGet={needToGet} needToBring={needToBring} needToDo={needToDo} updaters={listUpdaters}/>}
          {tab==="AI Assistant" && <AIAssistant data={data} listUpdaters={listUpdaters} updateSupplies={updateSupplies} setTab={setTab} openJob={openJob}/>}
        </main>
      </div>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({data,openJob,setTab}) {
  const {jobs,globalSupplies:sup,globalNeedToGet:get} = data;
  const totalDrops=jobs.reduce((s,j)=>s+(j.drops?.length||0),0);
  const totalRan=jobs.reduce((s,j)=>s+(j.drops?.filter(d=>d.ran).length||0),0);
  const totalTerm=jobs.reduce((s,j)=>s+(j.drops?.filter(d=>d.terminated).length||0),0);
  const lowStock=sup.filter(s=>s.qty<2).length;
  const stats=[
    {label:"Active Jobs",val:jobs.length,color:"#3b82f6",icon:"📁",click:()=>setTab("Jobs")},
    {label:"Total Drops",val:totalDrops,color:"#8b5cf6",icon:"🔌"},
    {label:"Wires Ran",val:totalRan,color:"#10b981",icon:"✅"},
    {label:"Terminated",val:totalTerm,color:"#f5a800",icon:"⚡"},
    {label:"Low Stock",val:lowStock,color:"#ef4444",icon:"📦",click:()=>setTab("Supplies")},
    {label:"Need to Get",val:(get||[]).filter(i=>!i.done).length,color:"#f97316",icon:"🛒",click:()=>setTab("Lists")},
  ];
  const upcoming=[...jobs].filter(j=>j.dueDate).sort((a,b)=>new Date(a.dueDate)-new Date(b.dueDate)).slice(0,3);
  return (
    <div style={{animation:"fadeUp 0.3s ease"}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(155px,1fr))",gap:12,marginBottom:22}}>
        {stats.map(s=>(
          <button key={s.label} className="card" onClick={s.click} style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:12,padding:"16px 15px",textAlign:"left",cursor:s.click?"pointer":"default",transition:"all 0.15s",color:"inherit",boxShadow:"0 2px 8px rgba(0,0,0,0.25)"}}>
            <div style={{fontSize:22,marginBottom:7}}>{s.icon}</div>
            <div style={{fontSize:26,fontWeight:800,color:s.color,lineHeight:1}}>{s.val}</div>
            <div style={{fontSize:11,color:"#3a5068",marginTop:3}}>{s.label}</div>
          </button>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1.3fr 1fr",gap:15}}>
        <div style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:12,padding:18}}>
          <SLabel>Job Progress</SLabel>
          {jobs.length===0?<Empty text="No jobs yet."/>:jobs.map(j=>{
            const tot=j.drops?.length||0,ran=j.drops?.filter(d=>d.ran).length||0,term=j.drops?.filter(d=>d.terminated).length||0;
            const overdue=j.dueDate&&new Date(j.dueDate)<new Date();
            const complete=tot>0&&term===tot;
            return (
              <div key={j.id} onClick={()=>openJob(j.id)} style={{padding:"9px 0",borderBottom:"1px solid #141e2b",cursor:"pointer"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:5}}>
                  <span style={{fontSize:13,fontWeight:600,color:"#c8d8e8"}}>{j.name}</span>
                  <div style={{display:"flex",gap:5,alignItems:"center"}}>
                    {complete&&<span style={{fontSize:9,background:"rgba(16,185,129,0.12)",color:"#10b981",padding:"1px 6px",borderRadius:4,fontWeight:700}}>DONE</span>}
                    {overdue&&!complete&&<span style={{fontSize:9,background:"rgba(239,68,68,0.12)",color:"#ef4444",padding:"1px 6px",borderRadius:4,fontWeight:700}}>OVERDUE</span>}
                    {j.dueDate&&<span style={{fontSize:10,color:"#3a5068"}}>{new Date(j.dueDate).toLocaleDateString()}</span>}
                  </div>
                </div>
                <div style={{display:"flex",gap:8}}>
                  <MiniBar pct={tot?Math.round(ran/tot*100):0} color="#10b981" label={`Ran ${ran}/${tot}`}/>
                  <MiniBar pct={tot?Math.round(term/tot*100):0} color="#f5a800" label={`Term ${term}/${tot}`}/>
                </div>
              </div>
            );
          })}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:15}}>
          <div style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:12,padding:18,flex:1}}>
            <SLabel>Supply Alerts</SLabel>
            {sup.filter(s=>s.qty<3).length===0
              ?<div style={{fontSize:12,color:"#10b981",padding:"8px 0"}}>✓ All supplies stocked</div>
              :sup.filter(s=>s.qty<3).slice(0,5).map(s=>(
                <div key={s.id} style={{display:"flex",alignItems:"center",gap:9,padding:"6px 0",borderBottom:"1px solid #141e2b"}}>
                  <img src={s.img||getImg(s.name)} alt={s.name} onError={e=>e.target.src=IMG.default} style={{width:32,height:32,borderRadius:6,objectFit:"cover",flexShrink:0}}/>
                  <div style={{flex:1}}><div style={{fontSize:12.5,fontWeight:600,color:"#c8d8e8"}}>{s.name}</div><div style={{fontSize:11,color:s.qty===0?"#ef4444":"#f5a800"}}>{s.qty} {s.unit}</div></div>
                  <span style={{fontSize:9,background:s.qty===0?"rgba(239,68,68,0.12)":"rgba(245,168,0,0.12)",color:s.qty===0?"#ef4444":"#f5a800",padding:"2px 6px",borderRadius:4,fontWeight:700}}>{s.qty===0?"OUT":"LOW"}</span>
                </div>
              ))}
          </div>
          {upcoming.length>0&&(
            <div style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:12,padding:18}}>
              <SLabel>Upcoming Deadlines</SLabel>
              {upcoming.map(j=>{
                const d=Math.ceil((new Date(j.dueDate)-new Date())/(86400000));
                return (
                  <div key={j.id} onClick={()=>openJob(j.id)} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:"1px solid #141e2b",cursor:"pointer"}}>
                    <span style={{fontSize:12.5,color:"#c8d8e8"}}>{j.name}</span>
                    <span style={{fontSize:11,color:d<0?"#ef4444":d<7?"#f5a800":"#4a6070"}}>{d<0?`${Math.abs(d)}d over`:d===0?"Today":`${d}d left`}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Jobs List ─────────────────────────────────────────────────────────────────
function JobsList({jobs,addJob,deleteJob,openJob}) {
  const [showForm,setShowForm]=useState(false);
  const [form,setForm]=useState({name:"",location:"",dueDate:"",dropCount:"",jobType:"Security Camera"});
  const jobTypes=["Security Camera","IP Camera","Fiber Optic","Network Cabling","General Electrical","NVR / DVR Install","Wireless","Other"];

  const create=async()=>{
    if(!form.name.trim())return;
    const id=Date.now();
    const drops=form.dropCount?Array.from({length:parseInt(form.dropCount)||0},(_,i)=>({id:i+1,label:`Drop ${i+1}`,ran:false,terminated:false})):[];
    await addJob({id,name:form.name.trim(),location:form.location.trim(),dueDate:form.dueDate,jobType:form.jobType,drops,jobSupplies:[],jobNeeds:[],mapImages:[],notes:"",createdAt:id});
    setForm({name:"",location:"",dueDate:"",dropCount:"",jobType:"Security Camera"});setShowForm(false);
  };

  return (
    <div style={{animation:"fadeUp 0.3s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:17}}>
        <span style={{color:"#3a5068",fontSize:13}}>{jobs.length} job{jobs.length!==1?"s":""} total</span>
        <PBtn onClick={()=>setShowForm(s=>!s)}>+ New Job</PBtn>
      </div>
      {showForm&&(
        <div style={{background:"#0d1520",border:"1px solid #1e2a3a",borderRadius:12,padding:18,marginBottom:18,animation:"fadeUp 0.2s ease"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1.2fr",gap:11,marginBottom:11}}>
            <FL label="Job Name"><FI value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="School / client name"/></FL>
            <FL label="Location"><FI value={form.location} onChange={e=>setForm(p=>({...p,location:e.target.value}))} placeholder="City, State"/></FL>
            <FL label="Job Type">
              <select value={form.jobType} onChange={e=>setForm(p=>({...p,jobType:e.target.value}))} style={{width:"100%",background:"#080c10",border:"1px solid #1e2a3a",borderRadius:7,color:"#dde4ed",padding:"8px 11px",fontSize:13,outline:"none"}}>
                {jobTypes.map(t=><option key={t}>{t}</option>)}
              </select>
            </FL>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr auto",gap:11,alignItems:"end"}}>
            <FL label="Due Date"><FI type="date" value={form.dueDate} onChange={e=>setForm(p=>({...p,dueDate:e.target.value}))}/></FL>
            <FL label="# of Drops (optional)"><FI type="number" min="0" value={form.dropCount} onChange={e=>setForm(p=>({...p,dropCount:e.target.value}))} placeholder="Can add later"/></FL>
            <PBtn onClick={create}>Create Job</PBtn>
          </div>
          <GBtn onClick={()=>setShowForm(false)} style={{marginTop:10}}>Cancel</GBtn>
        </div>
      )}
      <div style={{display:"grid",gap:12}}>
        {jobs.length===0?<Empty text="No jobs yet. Click '+ New Job' to get started."/>:jobs.map(job=>{
          const tot=job.drops?.length||0,ran=job.drops?.filter(d=>d.ran).length||0,term=job.drops?.filter(d=>d.terminated).length||0;
          const pctRan=tot?Math.round(ran/tot*100):0,pctTerm=tot?Math.round(term/tot*100):0;
          const overdue=job.dueDate&&new Date(job.dueDate)<new Date();
          const complete=tot>0&&term===tot;
          const daysLeft=job.dueDate?Math.ceil((new Date(job.dueDate)-new Date())/86400000):null;
          return (
            <div key={job.id} className="card" style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:13,overflow:"hidden",transition:"all 0.15s",cursor:"pointer",boxShadow:"0 2px 8px rgba(0,0,0,0.25)"}} onClick={()=>openJob(job.id)}>
              <div style={{padding:"14px 17px",display:"flex",alignItems:"center",gap:13}}>
                <div style={{width:40,height:40,borderRadius:9,background:"rgba(245,168,0,0.08)",border:"1px solid rgba(245,168,0,0.15)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <svg width="19" height="19" fill="none" stroke="#f5a800" strokeWidth="1.8" viewBox="0 0 24 24"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
                </div>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:2,flexWrap:"wrap"}}>
                    <span style={{fontWeight:700,fontSize:15,color:"#dde4ed"}}>{job.name}</span>
                    {job.jobType&&<span style={{fontSize:9.5,background:"rgba(59,130,246,0.1)",color:"#60a5fa",padding:"1px 7px",borderRadius:4,fontWeight:600}}>{job.jobType}</span>}
                    {complete&&<span style={{fontSize:9.5,background:"rgba(16,185,129,0.1)",color:"#10b981",padding:"1px 7px",borderRadius:4,fontWeight:700}}>COMPLETE</span>}
                    {overdue&&!complete&&<span style={{fontSize:9.5,background:"rgba(239,68,68,0.1)",color:"#ef4444",padding:"1px 7px",borderRadius:4,fontWeight:700}}>OVERDUE</span>}
                  </div>
                  <div style={{fontSize:11.5,color:"#3a5068"}}>{job.location}{daysLeft!==null&&` · ${daysLeft<0?`${Math.abs(daysLeft)}d overdue`:daysLeft===0?"Due today":`${daysLeft}d left`}`}</div>
                </div>
                <div style={{display:"flex",gap:16,flexShrink:0}}>
                  {[{v:ran,l:"Ran",c:"#10b981"},{v:term,l:"Term.",c:"#f5a800"},{v:tot,l:"Drops",c:"#8b5cf6"}].map(x=>(
                    <div key={x.l} style={{textAlign:"center"}}><div style={{fontWeight:800,fontSize:18,color:x.c,lineHeight:1}}>{x.v}</div><div style={{color:"#3a5068",fontSize:10.5}}>{x.l}</div></div>
                  ))}
                </div>
                <button onClick={e=>{e.stopPropagation();if(window.confirm("Delete this job?"))deleteJob(job.id)}} style={{background:"none",border:"none",color:"#1e2a3a",cursor:"pointer",fontSize:18,lineHeight:1,padding:"2px 5px",marginLeft:4}}>×</button>
              </div>
              <div style={{padding:"0 17px 13px",display:"flex",gap:8}}>
                <MiniBar pct={pctRan} color="#10b981" label={`Wire Ran ${pctRan}%`}/>
                <MiniBar pct={pctTerm} color="#f5a800" label={`Terminated ${pctTerm}%`}/>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Job Detail ────────────────────────────────────────────────────────────────
function JobDetail({job,updateJob,globalSupplies}) {
  const [inner,setInner]=useState("Drops");
  const [showAdd,setShowAdd]=useState(false);
  const [addCount,setAddCount]=useState("1");
  const [dropFilter,setDropFilter]=useState("all");
  const [dragOver,setDragOver]=useState(false);
  const fileRef=useRef();
  const [supplyInput,setSupplyInput]=useState("");
  const [needInput,setNeedInput]=useState("");
  const [editDue,setEditDue]=useState(false);

  const ran=job.drops?.filter(d=>d.ran).length||0;
  const term=job.drops?.filter(d=>d.terminated).length||0;
  const tot=job.drops?.length||0;

  const toggleDrop=(id,field)=>updateJob(job.id,j=>({...j,drops:j.drops.map(d=>d.id===id?{...d,[field]:!d[field]}:d)}));
  const removeDrop=id=>updateJob(job.id,j=>({...j,drops:j.drops.filter(d=>d.id!==id)}));
  const addDrops=()=>{
    const n=parseInt(addCount)||1,start=(job.drops?.length||0)+1;
    updateJob(job.id,j=>({...j,drops:[...(j.drops||[]),...Array.from({length:n},(_,i)=>({id:Date.now()+i,label:`Drop ${start+i}`,ran:false,terminated:false}))]}));
    setShowAdd(false);setAddCount("1");
  };
  const filteredDrops=(job.drops||[]).filter(d=>{
    if(dropFilter==="notRan")return !d.ran;
    if(dropFilter==="notTerminated")return d.ran&&!d.terminated;
    if(dropFilter==="complete")return d.ran&&d.terminated;
    return true;
  });
  const handleUpload=files=>Array.from(files).forEach(file=>{
    if(!file.type.startsWith("image/"))return;
    const r=new FileReader();
    r.onload=e=>updateJob(job.id,j=>({...j,mapImages:[...(j.mapImages||[]),{id:Date.now()+Math.random(),url:e.target.result,name:file.name}]}));
    r.readAsDataURL(file);
  });
  const addSupply=()=>{
    if(!supplyInput.trim())return;
    if(job.jobSupplies?.find(s=>s.name.toLowerCase()===supplyInput.toLowerCase())){setSupplyInput("");return;}
    updateJob(job.id,j=>({...j,jobSupplies:[...(j.jobSupplies||[]),{id:Date.now(),name:supplyInput.trim(),qty:0,unit:"units",img:getImg(supplyInput)}]}));
    setSupplyInput("");
  };
  const adjSupply=(sid,delta)=>updateJob(job.id,j=>({...j,jobSupplies:j.jobSupplies.map(s=>s.id===sid?{...s,qty:Math.max(0,s.qty+delta)}:s)}));
  const rmSupply=sid=>updateJob(job.id,j=>({...j,jobSupplies:j.jobSupplies.filter(s=>s.id!==sid)}));
  const addNeed=()=>{if(!needInput.trim())return;updateJob(job.id,j=>({...j,jobNeeds:[...(j.jobNeeds||[]),{id:Date.now(),text:needInput.trim(),done:false}]}));setNeedInput("");};
  const toggleNeed=nid=>updateJob(job.id,j=>({...j,jobNeeds:j.jobNeeds.map(n=>n.id===nid?{...n,done:!n.done}:n)}));
  const rmNeed=nid=>updateJob(job.id,j=>({...j,jobNeeds:j.jobNeeds.filter(n=>n.id!==nid)}));
  const overdue=job.dueDate&&new Date(job.dueDate)<new Date();

  return (
    <div style={{animation:"fadeUp 0.3s ease"}}>
      <div style={{display:"flex",gap:11,marginBottom:18,flexWrap:"wrap"}}>
        {[{l:"Total Drops",v:tot,c:"#8b5cf6"},{l:"Wires Ran",v:ran,c:"#10b981"},{l:"Terminated",v:term,c:"#f5a800"},{l:"Remaining",v:tot-ran,c:"#ef4444"}].map(s=>(
          <div key={s.l} style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:10,padding:"12px 16px",flex:1,minWidth:90,textAlign:"center"}}>
            <div style={{fontSize:24,fontWeight:800,color:s.c,lineHeight:1}}>{s.v}</div>
            <div style={{fontSize:10,color:"#3a5068",marginTop:3}}>{s.l}</div>
          </div>
        ))}
        <div style={{background:"#0d1520",border:`1px solid ${overdue?"rgba(239,68,68,0.3)":"#141e2b"}`,borderRadius:10,padding:"12px 16px",flex:1,minWidth:130,textAlign:"center",cursor:"pointer"}} onClick={()=>setEditDue(true)}>
          {editDue?(
            <FI type="date" value={job.dueDate||""} onChange={e=>{updateJob(job.id,{dueDate:e.target.value});setEditDue(false);}} onBlur={()=>setEditDue(false)} autoFocus style={{padding:"4px 8px",fontSize:12}}/>
          ):(
            <>
              <div style={{fontSize:13,fontWeight:700,color:overdue?"#ef4444":job.dueDate?"#f5a800":"#3a5068"}}>{job.dueDate?new Date(job.dueDate).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}):"Set due date"}</div>
              <div style={{fontSize:10,color:"#3a5068",marginTop:3}}>Due Date · tap to edit</div>
            </>
          )}
        </div>
      </div>

      <div style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:9,padding:"11px 16px",marginBottom:17,display:"flex",gap:13}}>
        <MiniBar pct={tot?Math.round(ran/tot*100):0} color="#10b981" label={`Wire Ran — ${ran}/${tot} (${tot?Math.round(ran/tot*100):0}%)`}/>
        <MiniBar pct={tot?Math.round(term/tot*100):0} color="#f5a800" label={`Terminated — ${term}/${tot} (${tot?Math.round(term/tot*100):0}%)`}/>
      </div>

      <div style={{display:"flex",gap:1,marginBottom:18,borderBottom:"1px solid #141e2b"}}>
        {["Drops","Supplies","Needs","Map","Notes"].map(t=>(
          <button key={t} onClick={()=>setInner(t)} style={{padding:"7px 15px",background:"none",border:"none",borderBottom:inner===t?"2px solid #f5a800":"2px solid transparent",color:inner===t?"#f5a800":"#3a5068",fontWeight:inner===t?700:400,cursor:"pointer",fontSize:13,transition:"all 0.12s",marginBottom:-1}}>
            {t}{t==="Needs"&&(job.jobNeeds||[]).filter(n=>!n.done).length>0&&<span style={{marginLeft:5,fontSize:9,background:"rgba(245,168,0,0.15)",color:"#f5a800",padding:"1px 6px",borderRadius:8,fontWeight:700}}>{(job.jobNeeds||[]).filter(n=>!n.done).length}</span>}
          </button>
        ))}
      </div>

      {inner==="Drops"&&(
        <div>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:13,flexWrap:"wrap",gap:9}}>
            <div style={{display:"flex",gap:6}}>
              {[["all","All"],["notRan","Not Ran"],["notTerminated","Ran/Not Term."],["complete","Complete"]].map(([v,l])=>(
                <button key={v} onClick={()=>setDropFilter(v)} style={{padding:"4px 10px",borderRadius:6,border:`1px solid ${dropFilter===v?"#f5a800":"#1e2a3a"}`,background:dropFilter===v?"rgba(245,168,0,0.08)":"none",color:dropFilter===v?"#f5a800":"#3a5068",fontSize:11,cursor:"pointer",fontWeight:dropFilter===v?600:400}}>{l}</button>
              ))}
            </div>
            <PBtn onClick={()=>setShowAdd(s=>!s)}>+ Add Drops</PBtn>
          </div>
          {showAdd&&(
            <div style={{background:"#0d1520",border:"1px solid #1e2a3a",borderRadius:9,padding:13,marginBottom:13,display:"flex",gap:9,alignItems:"flex-end"}}>
              <FL label="Number of drops to add" style={{flex:1}}><FI type="number" min="1" value={addCount} onChange={e=>setAddCount(e.target.value)} placeholder="e.g. 24"/></FL>
              <PBtn onClick={addDrops}>Add</PBtn><GBtn onClick={()=>setShowAdd(false)}>Cancel</GBtn>
            </div>
          )}
          {tot===0?<Empty text="No drops yet. Click '+ Add Drops' to get started."/>:
            filteredDrops.length===0?<Empty text="No drops match this filter."/>:
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(142px,1fr))",gap:9}}>
              {filteredDrops.map(drop=>{
                const done=drop.ran&&drop.terminated;
                return (
                  <div key={drop.id} style={{background:"#0d1520",border:`1px solid ${done?"rgba(16,185,129,0.35)":drop.ran?"rgba(245,168,0,0.25)":"#141e2b"}`,borderRadius:9,padding:"11px 12px",transition:"all 0.15s"}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:9}}>
                      <span style={{fontSize:12,fontWeight:700,color:done?"#10b981":drop.ran?"#f5a800":"#c8d8e8"}}>{drop.label}</span>
                      <button onClick={()=>removeDrop(drop.id)} style={{background:"none",border:"none",color:"#1e2a3a",cursor:"pointer",fontSize:12,lineHeight:1}}>×</button>
                    </div>
                    <label style={{display:"flex",alignItems:"center",gap:5,cursor:"pointer",fontSize:12,marginBottom:5,color:drop.ran?"#10b981":"#4a6070"}}>
                      <input type="checkbox" checked={drop.ran} onChange={()=>toggleDrop(drop.id,"ran")} style={{accentColor:"#10b981",cursor:"pointer"}}/>Wire Ran
                    </label>
                    <label style={{display:"flex",alignItems:"center",gap:5,cursor:"pointer",fontSize:12,color:drop.terminated?"#f5a800":"#4a6070"}}>
                      <input type="checkbox" checked={drop.terminated} onChange={()=>toggleDrop(drop.id,"terminated")} style={{accentColor:"#f5a800",cursor:"pointer"}}/>Wire Term.
                    </label>
                  </div>
                );
              })}
            </div>
          }
        </div>
      )}

      {inner==="Supplies"&&(
        <div>
          <p style={{color:"#3a5068",fontSize:13,marginTop:0,marginBottom:13}}>Track supplies on-site for this job specifically.</p>
          <div style={{display:"flex",gap:9,marginBottom:14}}><FI value={supplyInput} onChange={e=>setSupplyInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addSupply()} placeholder="Type a supply name…" style={{flex:1}}/><PBtn onClick={addSupply}>Add</PBtn></div>
          <div style={{marginBottom:16}}>
            <div style={{fontSize:10,color:"#1e2a3a",textTransform:"uppercase",letterSpacing:"0.08em",marginBottom:6,fontWeight:700}}>Quick Add from Global Inventory</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              {globalSupplies.map(gs=>(
                <button key={gs.id} onClick={()=>setSupplyInput(gs.name)} style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:6,color:"#4a6070",padding:"4px 9px",fontSize:11,cursor:"pointer",display:"flex",alignItems:"center",gap:5}}>
                  <img src={gs.img||getImg(gs.name)} alt="" onError={e=>e.target.src=IMG.default} style={{width:14,height:14,borderRadius:3,objectFit:"cover"}}/>{gs.name}
                </button>
              ))}
            </div>
          </div>
          {(!job.jobSupplies||job.jobSupplies.length===0)?<Empty text="No job-specific supplies yet."/>:(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(175px,1fr))",gap:11}}>
              {job.jobSupplies.map(s=>(
                <div key={s.id} style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:10,overflow:"hidden"}}>
                  <div style={{position:"relative"}}>
                    <img src={s.img||getImg(s.name)} alt={s.name} onError={e=>e.target.src=IMG.default} style={{width:"100%",height:88,objectFit:"cover"}}/>
                    <button onClick={()=>rmSupply(s.id)} style={{position:"absolute",top:5,right:5,background:"rgba(0,0,0,0.6)",border:"none",color:"white",borderRadius:4,cursor:"pointer",width:19,height:19,fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
                  </div>
                  <div style={{padding:"9px 11px"}}>
                    <div style={{fontWeight:600,fontSize:12.5,color:"#c8d8e8",marginBottom:8}}>{s.name}</div>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <CB onClick={()=>adjSupply(s.id,-1)}>−</CB>
                      <span style={{fontWeight:800,fontSize:16,color:"#dde4ed",minWidth:24,textAlign:"center"}}>{s.qty}</span>
                      <CB onClick={()=>adjSupply(s.id,1)}>+</CB>
                      <span style={{fontSize:10,color:"#3a5068"}}>{s.unit}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {inner==="Needs"&&(
        <div>
          <p style={{color:"#3a5068",fontSize:13,marginTop:0,marginBottom:13}}>Materials, tools, or tasks needed for this specific job.</p>
          <div style={{display:"flex",gap:9,marginBottom:14}}><FI value={needInput} onChange={e=>setNeedInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addNeed()} placeholder="Add something needed…" style={{flex:1}}/><PBtn onClick={addNeed}>Add</PBtn></div>
          {(!job.jobNeeds||job.jobNeeds.length===0)?<Empty text="Nothing added yet."/>:(
            <div style={{display:"grid",gap:6}}>
              {job.jobNeeds.map(n=>(
                <div key={n.id} style={{display:"flex",alignItems:"center",gap:9,padding:"8px 13px",background:"#0d1520",border:"1px solid #141e2b",borderRadius:8,opacity:n.done?0.45:1}}>
                  <input type="checkbox" checked={n.done} onChange={()=>toggleNeed(n.id)} style={{accentColor:"#f5a800",cursor:"pointer"}}/>
                  <span style={{flex:1,fontSize:13,color:"#c8d8e8",textDecoration:n.done?"line-through":"none"}}>{n.text}</span>
                  <button onClick={()=>rmNeed(n.id)} style={{background:"none",border:"none",color:"#1e2a3a",cursor:"pointer",fontSize:13}}>×</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {inner==="Map"&&(
        <div>
          <p style={{color:"#3a5068",fontSize:13,marginTop:0,marginBottom:13}}>Upload floor plans, CAD drawings, or diagrams showing each drop location.</p>
          <div onDragOver={e=>{e.preventDefault();setDragOver(true)}} onDragLeave={()=>setDragOver(false)} onDrop={e=>{e.preventDefault();setDragOver(false);handleUpload(e.dataTransfer.files)}} onClick={()=>fileRef.current?.click()} style={{border:`2px dashed ${dragOver?"#f5a800":"#1e2a3a"}`,borderRadius:10,padding:"26px",textAlign:"center",cursor:"pointer",marginBottom:16,background:dragOver?"rgba(245,168,0,0.03)":"none",transition:"all 0.15s"}}>
            <div style={{fontSize:28,marginBottom:7}}>🗺️</div>
            <div style={{color:"#3a5068",fontSize:13}}>Drag & drop floor plans or CAD screenshots here</div>
            <div style={{color:"#1e2a3a",fontSize:11,marginTop:3}}>PNG, JPG, GIF · Multiple files supported</div>
            <input ref={fileRef} type="file" accept="image/*" multiple style={{display:"none"}} onChange={e=>handleUpload(e.target.files)}/>
          </div>
          {(!job.mapImages||job.mapImages.length===0)?<Empty text="No maps uploaded yet."/>:(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(245px,1fr))",gap:12}}>
              {job.mapImages.map(img=>(
                <div key={img.id} style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:10,overflow:"hidden"}}>
                  <img src={img.url} alt={img.name} style={{width:"100%",height:185,objectFit:"contain",background:"#080c10",cursor:"zoom-in"}} onClick={()=>window.open(img.url,"_blank")}/>
                  <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 11px"}}>
                    <span style={{fontSize:11,color:"#4a6070",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{img.name}</span>
                    <button onClick={()=>updateJob(job.id,j=>({...j,mapImages:j.mapImages.filter(m=>m.id!==img.id)}))} style={{background:"none",border:"none",color:"#3a5068",cursor:"pointer",fontSize:13}}>×</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {inner==="Notes"&&(
        <div>
          <p style={{color:"#3a5068",fontSize:13,marginTop:0,marginBottom:11}}>Job notes, contacts, special instructions, or anything else to remember.</p>
          <textarea value={job.notes||""} onChange={e=>updateJob(job.id,{notes:e.target.value})} placeholder="e.g. Contact: John Smith (270) 555-1234 · NVR in room 104 · Fiber to IDF on 2nd floor…" style={{width:"100%",minHeight:200,background:"#0d1520",border:"1px solid #1e2a3a",borderRadius:9,color:"#c8d8e8",padding:"12px 14px",fontSize:13.5,lineHeight:1.65,resize:"vertical",outline:"none",fontFamily:"inherit"}}/>
        </div>
      )}
    </div>
  );
}

// ── Supplies ──────────────────────────────────────────────────────────────────
function Supplies({supplies,updateSupplies}) {
  const [showAdd,setShowAdd]=useState(false);
  const [form,setForm]=useState({name:"",unit:"units",qty:"0"});
  const [filter,setFilter]=useState("all");

  const adj=(id,d)=>updateSupplies(prev=>prev.map(s=>s.id===id?{...s,qty:Math.max(0,s.qty+d)}:s));
  const setQ=(id,v)=>updateSupplies(prev=>prev.map(s=>s.id===id?{...s,qty:Math.max(0,parseInt(v)||0)}:s));
  const add=()=>{if(!form.name.trim())return;updateSupplies(prev=>[...prev,{id:Date.now(),name:form.name.trim(),unit:form.unit||"units",qty:parseInt(form.qty)||0,img:getImg(form.name)}]);setForm({name:"",unit:"units",qty:"0"});setShowAdd(false);};
  const rm=id=>updateSupplies(prev=>prev.filter(s=>s.id!==id));
  const shown=supplies.filter(s=>filter==="low"?s.qty<3&&s.qty>0:filter==="out"?s.qty===0:true);

  return (
    <div style={{animation:"fadeUp 0.3s ease"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:17,flexWrap:"wrap",gap:9}}>
        <div style={{display:"flex",gap:6}}>
          {[["all","All"],["low","Low Stock"],["out","Out of Stock"]].map(([v,l])=>(
            <button key={v} onClick={()=>setFilter(v)} style={{padding:"5px 11px",borderRadius:6,border:`1px solid ${filter===v?"#f5a800":"#1e2a3a"}`,background:filter===v?"rgba(245,168,0,0.08)":"none",color:filter===v?"#f5a800":"#3a5068",fontSize:12,cursor:"pointer",fontWeight:filter===v?600:400}}>{l}</button>
          ))}
        </div>
        <PBtn onClick={()=>setShowAdd(s=>!s)}>+ Add Item</PBtn>
      </div>
      {showAdd&&(
        <div style={{background:"#0d1520",border:"1px solid #1e2a3a",borderRadius:11,padding:17,marginBottom:17}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 85px",gap:10,alignItems:"end"}}>
            <FL label="Item Name"><FI value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="e.g. Cat6 Cable"/></FL>
            <FL label="Unit"><FI value={form.unit} onChange={e=>setForm(p=>({...p,unit:e.target.value}))} placeholder="reels / units / boxes"/></FL>
            <FL label="Qty"><FI type="number" min="0" value={form.qty} onChange={e=>setForm(p=>({...p,qty:e.target.value}))}/></FL>
          </div>
          <div style={{display:"flex",gap:9,marginTop:12}}><PBtn onClick={add}>Add</PBtn><GBtn onClick={()=>setShowAdd(false)}>Cancel</GBtn></div>
        </div>
      )}
      {shown.length===0&&<Empty text="No supplies match this filter."/>}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(188px,1fr))",gap:13}}>
        {shown.map(s=>(
          <div key={s.id} style={{background:"#0d1520",border:`1px solid ${s.qty===0?"rgba(239,68,68,0.3)":s.qty<3?"rgba(245,168,0,0.25)":"#141e2b"}`,borderRadius:11,overflow:"hidden"}}>
            <div style={{position:"relative"}}>
              <img src={s.img||getImg(s.name)} alt={s.name} onError={e=>e.target.src=IMG.default} style={{width:"100%",height:102,objectFit:"cover"}}/>
              {s.qty<3&&<div style={{position:"absolute",top:7,right:7,fontSize:9.5,background:s.qty===0?"rgba(239,68,68,0.9)":"rgba(245,168,0,0.9)",color:"white",padding:"2px 7px",borderRadius:5,fontWeight:700}}>{s.qty===0?"OUT":"LOW"}</div>}
              <button onClick={()=>rm(s.id)} style={{position:"absolute",top:7,left:7,background:"rgba(0,0,0,0.55)",border:"none",color:"white",borderRadius:4,cursor:"pointer",width:20,height:20,fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>×</button>
            </div>
            <div style={{padding:"10px 12px"}}>
              <div style={{fontWeight:600,fontSize:13,color:"#c8d8e8",marginBottom:9}}>{s.name}</div>
              <div style={{display:"flex",alignItems:"center",gap:7}}>
                <CB onClick={()=>adj(s.id,-1)}>−</CB>
                <input type="number" value={s.qty} onChange={e=>setQ(s.id,e.target.value)} style={{width:45,textAlign:"center",background:"#080c10",border:"1px solid #1e2a3a",borderRadius:5,color:"#dde4ed",padding:"4px 0",fontSize:15,fontWeight:800}}/>
                <CB onClick={()=>adj(s.id,1)}>+</CB>
                <span style={{fontSize:10.5,color:"#3a5068"}}>{s.unit}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Lists ─────────────────────────────────────────────────────────────────────
function Lists({needToGet,needToBring,needToDo,updaters}) {
  const lists=[
    {key:"globalNeedToGet",items:needToGet,label:"Need to Get",color:"#ef4444",icon:"🛒",desc:"Materials and parts to purchase"},
    {key:"globalNeedToBring",items:needToBring,label:"Need to Bring",color:"#3b82f6",icon:"🧰",desc:"Equipment to bring from shop"},
    {key:"globalNeedToDo",items:needToDo,label:"Need to Do",color:"#8b5cf6",icon:"📌",desc:"Tasks, calls, and follow-ups"},
  ];
  return (
    <div style={{animation:"fadeUp 0.3s ease"}}>
      <p style={{color:"#3a5068",fontSize:13,marginTop:0,marginBottom:17}}>Company-wide lists shared across all jobs in real time.</p>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:15}}>
        {lists.map(l=><ListSection key={l.key} {...l} onUpdate={updaters[l.key]}/>)}
      </div>
    </div>
  );
}

function ListSection({items,label,color,icon,desc,onUpdate}) {
  const [input,setInput]=useState("");
  const add=()=>{if(!input.trim())return;onUpdate(prev=>[...(prev||[]),{id:Date.now(),text:input.trim(),done:false}]);setInput("");};
  const toggle=id=>onUpdate(prev=>prev.map(i=>i.id===id?{...i,done:!i.done}:i));
  const remove=id=>onUpdate(prev=>prev.filter(i=>i.id!==id));
  const pending=(items||[]).filter(i=>!i.done),done=(items||[]).filter(i=>i.done);
  return (
    <div style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:12,padding:18}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:5}}>
        <span style={{fontSize:20}}>{icon}</span>
        <div style={{flex:1}}><h3 style={{margin:0,fontSize:14,fontWeight:700,color:"#dde4ed"}}>{label}</h3></div>
        {pending.length>0&&<span style={{fontSize:10.5,background:`${color}1a`,color,padding:"2px 9px",borderRadius:10,fontWeight:700}}>{pending.length}</span>}
      </div>
      <div style={{fontSize:11,color:"#2a3e52",marginBottom:12}}>{desc}</div>
      <div style={{display:"flex",gap:7,marginBottom:12}}>
        <FI value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&add()} placeholder="Add item…" style={{flex:1}}/>
        <button onClick={add} style={{background:color,border:"none",borderRadius:7,color:"white",padding:"7px 13px",cursor:"pointer",fontWeight:700,fontSize:12.5}}>Add</button>
      </div>
      <div style={{maxHeight:280,overflowY:"auto"}}>
        {pending.map(item=><LI key={item.id} item={item} color={color} toggle={toggle} remove={remove}/>)}
        {done.length>0&&<><div style={{fontSize:9.5,color:"#1e2a3a",margin:"9px 0 5px",textTransform:"uppercase",letterSpacing:"0.07em",fontWeight:700}}>Completed ({done.length})</div>{done.map(item=><LI key={item.id} item={item} color={color} toggle={toggle} remove={remove}/>)}</>}
        {(items||[]).length===0&&<Empty text="Nothing here yet."/>}
      </div>
    </div>
  );
}
function LI({item,color,toggle,remove}) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 0",borderBottom:"1px solid #141e2b",opacity:item.done?0.4:1}}>
      <input type="checkbox" checked={item.done} onChange={()=>toggle(item.id)} style={{accentColor:color,cursor:"pointer",flexShrink:0}}/>
      <span style={{flex:1,fontSize:13,color:"#c8d8e8",textDecoration:item.done?"line-through":"none"}}>{item.text}</span>
      <button onClick={()=>remove(item.id)} style={{background:"none",border:"none",color:"#1e2a3a",cursor:"pointer",fontSize:13,lineHeight:1}}>×</button>
    </div>
  );
}

// ── AI Assistant ──────────────────────────────────────────────────────────────
function AIAssistant({data,listUpdaters,updateSupplies,setTab,openJob}) {
  const [input,setInput]=useState("");
  const [loading,setLoading]=useState(false);
  const [messages,setMessages]=useState([
    {role:"assistant",content:"Hey! I'm your Shelton Electrical assistant. Tell me what you need:\n\n• \"Need more Cat6 cable\" → adds to Need to Get\n• \"Bring the fiber tester\" → adds to Need to Bring\n• \"Call the inspector\" → adds to Need to Do\n• \"Open Graves County\" → opens that job\n• \"We have 4 reels of fiber\" → updates inventory\n\nWhat do you need?"}
  ]);
  const bottomRef=useRef();
  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"})},[messages]);

  const send=async()=>{
    if(!input.trim()||loading)return;
    const msg=input.trim();setInput("");
    setMessages(m=>[...m,{role:"user",content:msg}]);setLoading(true);
    const sys=`You are the field assistant for Shelton Electrical Products LLC, Paducah KY — a security camera and structured cabling company (IP cameras, NVR/DVR, Cat6, fiber optics, conduit).
Return ONLY valid JSON (no markdown):
{"action":"add_to_list"|"update_supply"|"open_job"|"navigate"|"chat","list":"globalNeedToGet"|"globalNeedToBring"|"globalNeedToDo","item":"string","supplyId":number,"supplyName":"string","supplyUnit":"string","qty":number,"jobId":number,"tab":"Jobs"|"Supplies"|"Lists"|"Dashboard","message":"short reply"}
Jobs: ${JSON.stringify(data.jobs.map(j=>({id:j.id,name:j.name})))}
Supplies: ${JSON.stringify(data.globalSupplies.map(s=>({id:s.id,name:s.name,qty:s.qty,unit:s.unit})))}
Rules: "need/out of/low on/order [x]"→globalNeedToGet. "bring/pack [x]"→globalNeedToBring. "call/schedule/don't forget [x]"→globalNeedToDo. "open/go to [job]"→open_job. "we have/set [x] to [n]"→update_supply. "show [tab]"→navigate.`;
    try {
      const res=await fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:600,system:sys,messages:[{role:"user",content:msg}]})});
      const rd=await res.json();
      const raw=rd.content?.map(c=>c.text||"").join("")||"{}";
      let p;try{p=JSON.parse(raw.replace(/```json|```/g,"").trim())}catch{p={action:"chat",message:"I got your message but had trouble processing it — try rephrasing."}}
      if(p.action==="add_to_list"&&p.list&&p.item)listUpdaters[p.list](prev=>[...(prev||[]),{id:Date.now(),text:p.item,done:false}]);
      else if(p.action==="update_supply"&&p.supplyId)updateSupplies(prev=>prev.map(s=>s.id===p.supplyId?{...s,qty:p.qty??s.qty}:s));
      else if(p.action==="update_supply"&&p.supplyName)updateSupplies(prev=>[...prev,{id:Date.now(),name:p.supplyName,unit:p.supplyUnit||"units",qty:p.qty||0,img:getImg(p.supplyName)}]);
      else if(p.action==="open_job"&&p.jobId)setTimeout(()=>openJob(p.jobId),700);
      else if(p.action==="navigate"&&p.tab)setTimeout(()=>setTab(p.tab),700);
      setMessages(m=>[...m,{role:"assistant",content:p.message||"Done!"}]);
    }catch{setMessages(m=>[...m,{role:"assistant",content:"Something went wrong — please try again."}]);}
    setLoading(false);
  };
  const suggestions=["Need more Cat6 cable","Low on fiber — add to get list","Bring the fiber tester","Open Graves County job","Call the project manager","We have 6 reels of Cat6"];
  return (
    <div style={{maxWidth:660,margin:"0 auto",display:"flex",flexDirection:"column",height:"calc(100vh - 148px)",animation:"fadeUp 0.3s ease"}}>
      <div style={{background:"rgba(245,168,0,0.04)",border:"1px solid rgba(245,168,0,0.12)",borderRadius:10,padding:"11px 15px",marginBottom:14}}>
        <div style={{fontWeight:700,fontSize:12,color:"#f5a800",marginBottom:7}}>⚡ Quick Commands</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
          {suggestions.map(s=><button key={s} onClick={()=>setInput(s)} style={{background:"rgba(245,168,0,0.05)",border:"1px solid rgba(245,168,0,0.1)",borderRadius:13,color:"#6a8098",padding:"3px 10px",fontSize:11.5,cursor:"pointer"}}>{s}</button>)}
        </div>
      </div>
      <div style={{flex:1,overflow:"auto",display:"flex",flexDirection:"column",gap:9,paddingBottom:8}}>
        {messages.map((m,i)=>(
          <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}>
            <div style={{maxWidth:"80%",padding:"10px 14px",borderRadius:11,fontSize:13.5,lineHeight:1.6,background:m.role==="user"?"linear-gradient(135deg,#f5a800,#c45000)":"#0d1520",color:m.role==="user"?"white":"#c8d8e8",border:m.role==="assistant"?"1px solid #141e2b":"none",whiteSpace:"pre-wrap"}}>{m.content}</div>
          </div>
        ))}
        {loading&&<div style={{display:"flex"}}><div style={{background:"#0d1520",border:"1px solid #141e2b",borderRadius:11,padding:"12px 15px",display:"flex",gap:5}}>{[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:"#f5a800",animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite`}}/>)}</div></div>}
        <div ref={bottomRef}/>
      </div>
      <div style={{display:"flex",gap:9,paddingTop:11,borderTop:"1px solid #141e2b"}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Tell me what you need…" style={{flex:1,background:"#0d1520",border:"1px solid #1e2a3a",borderRadius:9,color:"#dde4ed",padding:"11px 14px",fontSize:14,outline:"none"}}/>
        <button onClick={send} disabled={loading||!input.trim()} style={{background:"linear-gradient(135deg,#f5a800,#c45000)",border:"none",borderRadius:9,color:"white",padding:"11px 18px",cursor:"pointer",fontWeight:700,fontSize:14,opacity:loading||!input.trim()?0.4:1}}>Send</button>
      </div>
    </div>
  );
}

// ── Shared UI ─────────────────────────────────────────────────────────────────
function MiniBar({pct,color,label}){return(<div style={{flex:1}}><div style={{fontSize:10,color:"#3a5068",marginBottom:3}}>{label}</div><div style={{height:4,background:"#141e2b",borderRadius:2}}><div style={{height:"100%",width:`${pct}%`,background:color,borderRadius:2,transition:"width 0.4s"}}/></div></div>);}
function SLabel({children}){return <div style={{fontSize:10,color:"#1e2a3a",textTransform:"uppercase",letterSpacing:"0.09em",marginBottom:12,fontWeight:700}}>{children}</div>;}
function Empty({text}){return <div style={{textAlign:"center",padding:"20px 0",color:"#1e2a3a",fontSize:13}}>{text}</div>;}
function PBtn({onClick,children,disabled}){return <button onClick={onClick} disabled={disabled} style={{background:"linear-gradient(135deg,#f5a800,#c45000)",border:"none",borderRadius:8,color:"white",padding:"8px 15px",cursor:"pointer",fontWeight:700,fontSize:13,opacity:disabled?0.5:1}}>{children}</button>;}
function GBtn({onClick,children,style}){return <button onClick={onClick} style={{background:"#0d1520",border:"1px solid #1e2a3a",borderRadius:8,color:"#4a6070",padding:"8px 14px",cursor:"pointer",fontSize:13,...style}}>{children}</button>;}
function CB({onClick,children}){return <button onClick={onClick} style={{width:26,height:26,borderRadius:5,border:"1px solid #1e2a3a",background:"#080c10",color:"#dde4ed",cursor:"pointer",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{children}</button>;}
function FL({label,children,style}){return <div style={style}><label style={{display:"block",fontSize:10,color:"#3a5068",marginBottom:4,textTransform:"uppercase",letterSpacing:"0.07em",fontWeight:600}}>{label}</label>{children}</div>;}
function FI({style,...props}){return <input {...props} style={{width:"100%",background:"#080c10",border:"1px solid #1e2a3a",borderRadius:7,color:"#dde4ed",padding:"8px 11px",fontSize:13,outline:"none",...style}}/>;}
