import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createLog, deleteLog, getAlerts, getLogs, getStats, getTimeline,
  markAlertRead, patchLog, updateLog, getCollectors, exportLogsTxt, generateDemoEvent
} from "./api";

const demoLogs = [
  { id: 101, timestamp: new Date(Date.now()-2*60000).toISOString(), nivel: "CRITICAL", componente: "payment-service", mensagem: "Database connection pool exhausted", endpoint: "/api/payments", metodo: "POST", status_code: 500, duracao_ms: 1820, trace_id: "tr_8f92a1" },
  { id: 102, timestamp: new Date(Date.now()-7*60000).toISOString(), nivel: "ERROR", componente: "auth-service", mensagem: "JWT validation failed", endpoint: "/api/auth/session", metodo: "POST", status_code: 401, duracao_ms: 94, trace_id: "tr_77a19c" },
  { id: 103, timestamp: new Date(Date.now()-13*60000).toISOString(), nivel: "WARNING", componente: "worker", mensagem: "Queue latency above threshold", endpoint: "/internal/jobs", metodo: "GET", status_code: 200, duracao_ms: 731, trace_id: "tr_14bd21" },
  { id: 104, timestamp: new Date(Date.now()-18*60000).toISOString(), nivel: "INFO", componente: "api-gateway", mensagem: "Request completed successfully", endpoint: "/api/logs", metodo: "GET", status_code: 200, duracao_ms: 41, trace_id: "tr_0aa832" },
  { id: 105, timestamp: new Date(Date.now()-26*60000).toISOString(), nivel: "ERROR", componente: "inventory-service", mensagem: "Timeout while calling upstream service", endpoint: "/api/inventory", metodo: "GET", status_code: 504, duracao_ms: 3000, trace_id: "tr_c182de" },
  { id: 106, timestamp: new Date(Date.now()-34*60000).toISOString(), nivel: "INFO", componente: "api-gateway", mensagem: "Health check completed", endpoint: "/api/health", metodo: "GET", status_code: 200, duracao_ms: 17, trace_id: "tr_9012cc" },
];

const demoAlerts = [
  { id: 1, componente: "payment-service", descricao: "5xx acima do limite nos últimos 5 minutos", nivel: "CRITICAL", created_at: new Date(Date.now()-3*60000).toISOString() },
  { id: 2, componente: "inventory-service", descricao: "Latência P95 acima de 2s", nivel: "WARNING", created_at: new Date(Date.now()-21*60000).toISOString() },
];

const demoTimeline = Array.from({ length: 12 }, (_, i) => ({
  hora: `${String(i*2).padStart(2,"0")}:00`,
  INFO: 18+i*2, WARNING: 5+(i%4), ERROR: 3+(i%3), CRITICAL: i%3
}));

const demoMode = new URLSearchParams(window.location.search).get("demo") === "1";

const levelMeta = {
  INFO: { label: "Informações", cls: "info" },
  WARNING: { label: "Avisos", cls: "warning" },
  ERROR: { label: "Erros", cls: "error" },
  CRITICAL: { label: "Críticos", cls: "critical" },
};

function normalizeLogs(data) {
  if (Array.isArray(data)) return data;
  return data?.logs || data?.items || data?.data || [];
}
function normalizeAlerts(data) { return Array.isArray(data) ? data : data?.alerts || data?.items || data?.data || []; }
function normalizeTimeline(data) { return Array.isArray(data) ? data : data?.timeline || data?.data || []; }
function countStats(stats, logs) {
  const sev = stats?.por_severidade || stats?.by_level || {};
  return {
    total: stats?.total_geral ?? stats?.total ?? logs.length,
    INFO: sev.INFO ?? logs.filter(x => x.nivel === "INFO").length,
    WARNING: sev.WARNING ?? logs.filter(x => x.nivel === "WARNING").length,
    ERROR: sev.ERROR ?? logs.filter(x => x.nivel === "ERROR").length,
    CRITICAL: sev.CRITICAL ?? logs.filter(x => x.nivel === "CRITICAL").length,
  };
}
function timeAgo(date) {
  const d = new Date(date); const sec = Math.max(0, Math.floor((Date.now()-d.getTime())/1000));
  if (sec < 60) return `${sec}s atrás`; if (sec < 3600) return `${Math.floor(sec/60)}min atrás`; return `${Math.floor(sec/3600)}h atrás`;
}
function formatDate(date) { return new Date(date).toLocaleString("pt-BR", { day:"2-digit", month:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit" }); }

export default function App() {
  const [logs, setLogs] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState(null);
  const [timeline, setTimeline] = useState([]);
  const [collectors, setCollectors] = useState([]);
  const [level, setLevel] = useState("ALL");
  const [query, setQuery] = useState("");
  const [range, setRange] = useState(24);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [connected, setConnected] = useState(true);
  const [lastSync, setLastSync] = useState(new Date());
  const [notice, setNotice] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newLog, setNewLog] = useState({ nivel:"INFO", componente:"api-gateway", mensagem:"", endpoint:"/api/", metodo:"GET", status_code:200, duracao_ms:0 });

  const load = useCallback(async (manual = false) => {
    if (manual) setLoading(true);

    try {
      if (demoMode && !manual) {
        try {
          await generateDemoEvent();
        } catch (error) {
          if (error.response?.status !== 429) {
            console.warn("Falha ao gerar evento de demonstração:", error);
          }
        }
      }

      const results = await Promise.allSettled([
        getStats(),
        getLogs({ nivel: level !== "ALL" ? level : undefined, keyword: query || undefined }),
        getAlerts(false),
        getTimeline(range),
        getCollectors()
      ]);

      const [statsResult, logsResult, alertsResult, timelineResult, collectorsResult] = results;
      const failures = results.filter(result => result.status === "rejected");

      if (statsResult.status === "fulfilled") setStats(statsResult.value);
      if (logsResult.status === "fulfilled") setLogs(normalizeLogs(logsResult.value));
      if (alertsResult.status === "fulfilled") setAlerts(normalizeAlerts(alertsResult.value));
      if (timelineResult.status === "fulfilled") setTimeline(normalizeTimeline(timelineResult.value));

      if (collectorsResult.status === "fulfilled") {
        const data = collectorsResult.value;
        setCollectors(Array.isArray(data) ? data : (data?.collectors || data?.value || []));
      }

      if (failures.length === 0) {
        setConnected(true);
        setLastSync(new Date());
        if (manual) setNotice("Dados atualizados com sucesso.");
      } else if (failures.length === results.length) {
        setConnected(false);
        if (manual) setNotice("Não foi possível atualizar os dados. A API está indisponível ou bloqueou as requisições.");
      } else {
        setConnected(false);
        if (manual) {
          setNotice(`${failures.length} de ${results.length} consultas falharam. As demais informações foram atualizadas.`);
        }
      }
      if (failures.length === results.length) {
        setStats(previous => previous || {
          total_geral: demoLogs.length,
          por_severidade: { INFO: 2, WARNING: 1, ERROR: 2, CRITICAL: 1 }
        });
        setLogs(previous => previous.length ? previous : demoLogs);
        setAlerts(previous => previous.length ? previous : demoAlerts);
        setTimeline(previous => previous.length ? previous : demoTimeline);
      }
    } catch (error) {
      console.error("Falha ao atualizar o dashboard:", error);
      setConnected(false);
      if (manual) setNotice("Não foi possível atualizar os dados. Verifique a conexão com a API.");
    } finally {
      setLoading(false);
    }
  }, [level, query, range]);

  useEffect(() => {
    load();
    const id = setInterval(() => load(), 10000);
    return () => clearInterval(id);
  }, [load]);

  const counts = useMemo(() => countStats(stats, logs), [stats, logs]);
  const filteredLogs = useMemo(() => logs.filter(log => {
    const okLevel = level === "ALL" || log.nivel === level;
    const text = `${log.componente||""} ${log.mensagem||""} ${log.endpoint||""} ${log.metodo||""}`.toLowerCase();
    return okLevel && text.includes(query.toLowerCase());
  }), [logs, level, query]);

  async function handleRead(id) {
    try { if (connected) await markAlertRead(id); setAlerts(a => a.filter(x => x.id !== id)); setNotice("Alerta marcado como resolvido"); } catch { setNotice("Não foi possível atualizar o alerta na API"); }
  }
  async function handleCreate(e) {
    e.preventDefault();
    try {
      const created = connected ? await createLog(newLog) : { ...newLog, id: Date.now(), timestamp: new Date().toISOString(), trace_id: "demo" };
      setLogs(prev => [created, ...prev]); setShowCreate(false); setNotice("Log criado com sucesso (POST)");
    } catch { setNotice("POST /api/logs não está disponível no backend atual"); }
  }
  async function handleUpdate(log) {
    const payload = { ...log, mensagem: `${log.mensagem} [revisado]` };
    try { const updated = connected ? await updateLog(log.id, payload) : payload; setLogs(prev => prev.map(x => x.id === log.id ? updated : x)); setSelected(updated); setNotice("Log atualizado (PUT)"); } catch { setNotice("PUT /api/logs/:id não está disponível no backend atual"); }
  }
  async function handlePatch(log) {
    try { const updated = connected ? await patchLog(log.id, { nivel: log.nivel === "CRITICAL" ? "ERROR" : "CRITICAL" }) : { ...log, nivel: log.nivel === "CRITICAL" ? "ERROR" : "CRITICAL" }; setLogs(prev => prev.map(x => x.id === log.id ? updated : x)); setSelected(updated); setNotice("Nível alterado (PATCH)"); } catch { setNotice("PATCH /api/logs/:id não está disponível no backend atual"); }
  }
  async function handleDelete(log) {
    if (!window.confirm("Excluir este log?")) return;
    try { if (connected) await deleteLog(log.id); setLogs(prev => prev.filter(x => x.id !== log.id)); setSelected(null); setNotice("Log excluído (DELETE)"); } catch { setNotice("DELETE /api/logs/:id não está disponível no backend atual"); }
  }
  function handleExportTxt() {
    window.open(exportLogsTxt({ nivel: level !== "ALL" ? level : undefined, keyword: query || undefined }), "_blank");
    setNotice("Exportação TXT iniciada");
  }


  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">⌁</div><div><strong>LogWatch</strong><span>Observability Platform</span></div></div>
      <nav>
        <button className={view === "overview" ? "nav active" : "nav"} onClick={() => setView("overview")}>▦ <span>Visão geral</span></button>
        <button className={view === "logs" ? "nav active" : "nav"} onClick={() => setView("logs")}>≡ <span>Explorador de logs</span></button>
        <button className={view === "alerts" ? "nav active" : "nav"} onClick={() => setView("alerts")}>♢ <span>Alertas <b>{alerts.length}</b></span></button>
      </nav>
      <div className="sidebar-bottom"><div className={`connection ${connected ? "up" : "down"}`}><i/> {connected ? "API + SQLite" : "API indisponível"}</div><small>{collectors.length ? `${collectors.filter(x => x.status === "online").length} online · ${collectors.filter(x => x.status === "offline").length} offline` : "Aguardando coletor"}</small></div>
    </aside>

    <nav className="mobile-nav" aria-label="Navegação principal">
      <button className={view === "overview" ? "mobile-nav-item active" : "mobile-nav-item"} onClick={() => setView("overview")}>
        <span aria-hidden="true">▦</span>
        <small>Visão geral</small>
      </button>
      <button className={view === "logs" ? "mobile-nav-item active" : "mobile-nav-item"} onClick={() => setView("logs")}>
        <span aria-hidden="true">≡</span>
        <small>Logs</small>
      </button>
      <button className={view === "alerts" ? "mobile-nav-item active" : "mobile-nav-item"} onClick={() => setView("alerts")}>
        <span className="mobile-nav-alert-icon" aria-hidden="true">♢{alerts.length > 0 && <b>{alerts.length}</b>}</span>
        <small>Alertas</small>
      </button>
    </nav>
    <main className="content">
      <header className="topbar"><div><div className="eyebrow">OBSERVABILIDADE / TCC</div><h1>{view === "overview" ? "Visão geral" : view === "logs" ? "Explorador de logs" : "Central de alertas"}</h1></div><div className="top-actions"><span className="sync">● Atualizado {timeAgo(lastSync)}</span><button className={`icon-btn ${loading ? "is-loading" : ""}`} onClick={() => load(true)} title={loading ? "Atualizando..." : "Atualizar"} aria-label="Atualizar dados" aria-busy={loading} disabled={loading}>{"\u21bb"}</button><button className="secondary" onClick={handleExportTxt}>↓ TXT</button><button className="primary" onClick={() => setShowCreate(true)}>＋ Novo log</button></div></header>

      {notice && <div className="notice">{notice}<button onClick={() => setNotice("")}>×</button></div>}

      {view === "overview" && <>
        <section className="hero"><div><span className="live-pill"><i/> {demoMode ? "DEMONSTRAÇÃO AUTOMÁTICA" : "LIVE MONITORING"}</span><h2>Saúde das aplicações</h2><p>Uma visão operacional dos eventos, erros e alertas coletados pelo sistema.</p></div><div className="range"><button className={range===1?"selected":""} onClick={()=>setRange(1)}>1h</button><button className={range===6?"selected":""} onClick={()=>setRange(6)}>6h</button><button className={range===12?"selected":""} onClick={()=>setRange(12)}>12h</button><button className={range===24?"selected":""} onClick={()=>setRange(24)}>24h</button></div></section>
        <section className="metrics">
          {[["TOTAL","Todos os eventos",counts.total,"total","▦"],["INFO","Informativos",counts.INFO,"info","ⓘ"],["WARNING","Atenção",counts.WARNING,"warning","⚠"],["ERROR","Erros",counts.ERROR,"error","↗"],["CRITICAL","Críticos",counts.CRITICAL,"critical","✦"]].map(([k,l,v,c,icon]) => <button key={k} className={`metric ${c}`} onClick={()=>{setLevel(k==="TOTAL"?"ALL":k);setView("logs")}}><span className="metric-icon" aria-hidden="true">{icon}</span><span className="metric-label">{l}</span><strong>{v}</strong><small>{k === "TOTAL" ? "eventos coletados" : "último período"}</small><span className="metric-accent" aria-hidden="true"/></button>)}
        </section>
        <section className="collector-strip">
          <div className="panel collector-card">
            <div>
              <span className="eyebrow">COLETA</span>
              <h3>Saúde dos coletores</h3>
              {collectors.length ? (
                <div className="collector-status-list">
                  {collectors.map(x => (
                    <span key={x.nome} className={`collector-status ${x.status === "online" ? "online" : "offline"}`}>
                      <i />{x.nome}: {x.status === "online" ? "Online" : "Offline"}
                    </span>
                  ))}
                </div>
              ) : <p>Nenhum heartbeat recebido ainda</p>}
            </div>
            <strong>{collectors.filter(x => x.status === "online").length}<small> online</small></strong>
          </div>
          <div className="panel collector-card"><div><span className="eyebrow">PERSISTÊNCIA</span><h3>SQLite</h3><p>Logs normalizados, alertas e eventos armazenados localmente.</p></div><strong>OK</strong></div>
        </section>
        <section className="grid-two"><div className="panel chart-panel"><div className="panel-head"><div><h3>Volume de eventos</h3><span>Distribuição por severidade</span></div><div className="legend">{Object.keys(levelMeta).map(k=><span key={k}><i className={levelMeta[k].cls}/>{k}</span>)}</div></div><Timeline data={timeline.length ? timeline : demoTimeline}/></div><div className="panel"><div className="panel-head"><div><h3>Alertas ativos</h3><span>Prioridade operacional</span></div><button className="link" onClick={()=>setView("alerts")}>Ver todos →</button></div><div className="alerts-list">{alerts.slice(0,4).map(a=><AlertItem key={a.id} alert={a} onRead={handleRead}/>)}{!alerts.length && <Empty text="Nenhum alerta pendente"/>}</div></div></section>
        <section className="panel table-panel"><div className="panel-head"><div><h3>Eventos recentes</h3><span>Últimos logs processados pelo sistema</span></div><button className="link" onClick={()=>setView("logs")}>Abrir explorador →</button></div><LogTable logs={filteredLogs.slice(0,6)} onSelect={setSelected}/></section>
      </>}

      {view === "logs" && <section className="panel table-panel large"><div className="toolbar"><div className="search">⌕<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar por mensagem, serviço, endpoint..."/></div><div className="filters">{["ALL","INFO","WARNING","ERROR","CRITICAL"].map(x=><button key={x} className={level===x?`filter ${x.toLowerCase()} active`:"filter"} onClick={()=>setLevel(x)}>{x === "ALL" ? "Todos" : x}</button>)}</div></div><div className="panel-head compact"><div><h3>{filteredLogs.length} eventos encontrados</h3><span>Filtro aplicado em tempo real</span></div><button className="primary" onClick={()=>setShowCreate(true)}>＋ Inserir evento</button></div><LogTable logs={filteredLogs} onSelect={setSelected}/></section>}

      {view === "alerts" && <section className="alerts-page"><div className="alert-summary"><div><span>ALERTAS ATIVOS</span><strong>{alerts.length}</strong></div><div><span>CRÍTICOS</span><strong>{alerts.filter(a=>a.nivel==="CRITICAL").length}</strong></div><div><span>STATUS</span><strong>Operacional</strong></div></div><div className="panel"><div className="panel-head"><div><h3>Fila de incidentes</h3><span>Revise e marque os alertas tratados</span></div></div>{alerts.map(a=><AlertItem key={a.id} alert={a} onRead={handleRead} expanded/>)}{!alerts.length&&<Empty text="Tudo limpo por aqui"/>}</div></section>}

      <footer><span>LogWatch · Sistema Inteligente de Monitoramento de Logs</span><span>GET · POST · PUT · PATCH · DELETE</span></footer>
    </main>

    {selected && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}><div className="modal"><div className="modal-head"><div><span className={`level ${String(selected.nivel||"INFO").toLowerCase()}`}>{selected.nivel}</span><h2>Detalhes do evento</h2></div><button className="close" onClick={()=>setSelected(null)}>×</button></div><div className="detail-grid">{[["Timestamp",formatDate(selected.timestamp)], ["Serviço",selected.componente], ["Mensagem",selected.mensagem], ["Endpoint",selected.endpoint||"—"], ["Método HTTP",selected.metodo_http||selected.metodo||"—"], ["Status",selected.status_code||"—"], ["Duração",selected.duracao_ms ? `${selected.duracao_ms} ms` : "—"], ["Trace ID",selected.trace_id||"—"]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div><div className="modal-actions"><button onClick={()=>handlePatch(selected)}>PATCH nível</button><button onClick={()=>handleUpdate(selected)}>PUT atualizar</button><button className="danger" onClick={()=>handleDelete(selected)}>DELETE remover</button></div></div></div>}

    {showCreate && <div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setShowCreate(false)}><form className="modal form" onSubmit={handleCreate}><div className="modal-head"><div><span className="eyebrow">POST /api/logs</span><h2>Novo evento</h2></div><button type="button" className="close" onClick={()=>setShowCreate(false)}>×</button></div><div className="form-grid"><label>Severidade<select value={newLog.nivel} onChange={e=>setNewLog({...newLog,nivel:e.target.value})}>{Object.keys(levelMeta).map(x=><option key={x}>{x}</option>)}</select></label><label>Método HTTP<select value={newLog.metodo} onChange={e=>setNewLog({...newLog,metodo:e.target.value})}>{["GET","POST","PUT","PATCH","DELETE"].map(x=><option key={x}>{x}</option>)}</select></label><label>Componente<input value={newLog.componente} onChange={e=>setNewLog({...newLog,componente:e.target.value})}/></label><label>Status<input type="number" value={newLog.status_code} onChange={e=>setNewLog({...newLog,status_code:Number(e.target.value)})}/></label><label className="full">Endpoint<input value={newLog.endpoint} onChange={e=>setNewLog({...newLog,endpoint:e.target.value})}/></label><label className="full">Mensagem<textarea required rows="4" value={newLog.mensagem} onChange={e=>setNewLog({...newLog,mensagem:e.target.value})} placeholder="Descreva o evento ou erro..."/></label></div><div className="modal-actions"><button type="button" onClick={()=>setShowCreate(false)}>Cancelar</button><button className="primary" type="submit">Enviar evento</button></div></form></div>}
  </div>
}

function AlertItem({alert,onRead,expanded}) { return <div className={`alert-item ${String(alert.nivel||"WARNING").toLowerCase()} ${expanded?"expanded":""}`}><div className="alert-dot"/><div className="alert-body"><div><strong>{alert.componente || "Sistema"}</strong><span>{timeAgo(alert.created_at || alert.timestamp)}</span></div><p>{alert.descricao || alert.mensagem}</p>{expanded&&<small>Evento detectado automaticamente pelo motor de análise.</small>}</div><button onClick={()=>onRead(alert.id)}>Resolver</button></div> }
function Empty({text}) { return <div className="empty"><span>✓</span>{text}</div> }
function LogTable({logs,onSelect}) { return <div className="table-wrap"><table><thead><tr><th>Severidade</th><th>Horário</th><th>Serviço</th><th>Mensagem</th><th>HTTP</th><th>Status</th><th>Latência</th></tr></thead><tbody>{logs.map((l,i)=><tr key={l.id ?? i} onClick={()=>onSelect(l)}><td><span className={`level ${String(l.nivel||"INFO").toLowerCase()}`}>{l.nivel||"INFO"}</span></td><td className="muted">{formatDate(l.timestamp || l.data_hora || new Date())}</td><td><strong>{l.componente||l.component||"—"}</strong></td><td className="message">{l.mensagem||l.message||"—"}</td><td><code>{l.metodo_http||l.metodo||"—"}</code></td><td><span className={`status-code s${String(l.status_code||200)[0]}`}>{l.status_code||200}</span></td><td className="muted">{l.duracao_ms ? `${l.duracao_ms} ms` : "—"}</td></tr>)}</tbody></table>{!logs.length&&<Empty text="Nenhum evento corresponde aos filtros"/>}</div> }
function Timeline({data}) {
  const levels = ["INFO", "WARNING", "ERROR", "CRITICAL"];
  const chartData = Array.isArray(data) ? data : [];

  const width = 920;
  const height = 270;
  const left = 48;
  const right = 16;
  const top = 18;
  const bottom = 38;
  const plotWidth = width - left - right;
  const plotHeight = height - top - bottom;

  const totals = chartData.map(d =>
    levels.reduce((sum, level) =>
      sum + Math.max(0, Number(d[level]) || 0), 0)
  );

  const maxTotal = Math.max(1, ...totals);
  const xAt = i => chartData.length <= 1
    ? left + plotWidth / 2
    : left + (i / (chartData.length - 1)) * plotWidth;
  const yAt = value =>
    top + plotHeight - (value / maxTotal) * plotHeight;

  // Curvas suaves para evitar o aspecto de polígonos rígidos
  const smoothPath = (points, move = true) => {
    if (!points.length) return "";

    let path = `${move ? "M" : "L"} ${points[0][0]} ${points[0][1]}`;

    if (points.length === 2) {
      return path + ` L ${points[1][0]} ${points[1][1]}`;
    }

    for (let i = 0; i < points.length - 1; i++) {
      const previous = points[Math.max(0, i - 1)];
      const current = points[i];
      const next = points[i + 1];
      const following = points[Math.min(points.length - 1, i + 2)];

      const cp1x = current[0] + (next[0] - previous[0]) / 6;
      const cp1y = current[1] + (next[1] - previous[1]) / 6;
      const cp2x = next[0] - (following[0] - current[0]) / 6;
      const cp2y = next[1] - (following[1] - current[1]) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next[0]} ${next[1]}`;
    }

    return path;
  };

  let lower = chartData.map(() => 0);

  const areas = levels.map(level => {
    const upper = chartData.map((d, i) =>
      lower[i] + Math.max(0, Number(d[level]) || 0)
    );

    const upperPoints = upper.map((value, i) =>
      [xAt(i), yAt(value)]
    );

    const lowerPoints = lower.map((value, i) =>
      [xAt(i), yAt(value)]
    ).reverse();

    const path = chartData.length
      ? `${smoothPath(upperPoints)} ${smoothPath(lowerPoints, false)} Z`
      : "";

    lower = upper;
    return {level, path};
  });

  const totalPoints = totals.map((value, i) =>
    [xAt(i), yAt(value)]
  );

  const totalPath = smoothPath(totalPoints);
  const labelStep = Math.max(1, Math.ceil(chartData.length / 6));

  return (
    <div className="timeline-chart">
      <div className="timeline-chart-inner">
        <svg
          className="timeline-svg"
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label="Volume de eventos por severidade e total ao longo do tempo"
        >
          <defs>
            <linearGradient id="area-info" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#75adff" stopOpacity=".82" />
              <stop offset="100%" stopColor="#397bd8" stopOpacity=".32" />
            </linearGradient>
            <linearGradient id="area-warning" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffdc82" stopOpacity=".88" />
              <stop offset="100%" stopColor="#c58d27" stopOpacity=".38" />
            </linearGradient>
            <linearGradient id="area-error" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffad83" stopOpacity=".9" />
              <stop offset="100%" stopColor="#d65e38" stopOpacity=".42" />
            </linearGradient>
            <linearGradient id="area-critical" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff8797" stopOpacity=".92" />
              <stop offset="100%" stopColor="#c93650" stopOpacity=".48" />
            </linearGradient>
          </defs>

          {[0, .25, .5, .75, 1].map((fraction, i) => {
            const y = yAt(maxTotal * fraction);
            return (
              <g key={i}>
                <line
                  x1={left}
                  x2={width - right}
                  y1={y}
                  y2={y}
                  className="timeline-grid-line"
                />
                <text x={left - 10} y={y + 4} className="timeline-y-label">
                  {Math.round(maxTotal * fraction)}
                </text>
              </g>
            );
          })}

          {areas.map(({level, path}) => (
            <path
              key={level}
              d={path}
              fill={`url(#area-${level.toLowerCase()})`}
              className={`timeline-area ${level.toLowerCase()}`}
            />
          ))}

          {chartData.length > 1 && (
            <path d={totalPath} className="timeline-total-line" />
          )}

          {totalPoints.map(([x, y], i) => (
            <circle
              key={`total-${i}`}
              cx={x}
              cy={y}
              r="3.5"
              className="timeline-total-point"
            >
              <title>
                {`${chartData[i].hora || chartData[i].time || i} · Total: ${totals[i]} · ${levels.map(level => `${level}: ${Number(chartData[i][level]) || 0}`).join(" · ")}`}
              </title>
            </circle>
          ))}

          {chartData.map((d, i) => {
            if (i !== 0 && i !== chartData.length - 1 && i % labelStep !== 0) {
              return null;
            }

            return (
              <text
                key={`label-${i}`}
                x={xAt(i)}
                y={height - 9}
                textAnchor="middle"
                className="timeline-x-label"
              >
                {d.hora || d.time || i}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

