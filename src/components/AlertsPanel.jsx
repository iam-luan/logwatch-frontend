export default function AlertsPanel({ alerts, onMarkRead }) {
  if (!alerts || alerts.length === 0) {
    return (
      <div style={styles.panelOk}>
        ✅ Nenhum alerta crítico pendente.
      </div>
    );
  }

  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>🚨 Alertas Críticos ({alerts.length})</h3>
      <div style={styles.list}>
        {alerts.map((a) => (
          <div key={a.id} style={styles.item}>
            <div>
              <strong style={styles.component}>{a.componente}</strong>
              <p style={styles.desc}>{a.descricao}</p>
              <span style={styles.time}>{a.data_alerta}</span>
            </div>
            <button style={styles.btn} onClick={() => onMarkRead(a.id)}>
              Marcar como lido
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  panel: {
    background: "rgba(224,49,63,0.08)",
    border: "1px solid var(--critical)",
    borderRadius: "10px",
    padding: "16px",
    marginBottom: "20px",
  },
  panelOk: {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "14px 16px",
    marginBottom: "20px",
    color: "var(--text-dim)",
    fontSize: "13px",
  },
  title: {
    margin: "0 0 12px 0",
    fontSize: "14px",
    color: "var(--critical)",
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxHeight: "220px",
    overflowY: "auto",
  },
  item: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "8px",
    padding: "10px 12px",
  },
  component: {
    fontSize: "13px",
    color: "var(--text)",
  },
  desc: {
    margin: "4px 0",
    fontSize: "12px",
    color: "var(--text-dim)",
  },
  time: {
    fontSize: "11px",
    color: "var(--text-dim)",
  },
  btn: {
    background: "var(--panel-2)",
    border: "1px solid var(--border)",
    borderRadius: "6px",
    padding: "6px 10px",
    color: "var(--text)",
    fontSize: "12px",
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
};
