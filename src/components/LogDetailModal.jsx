const LEVEL_COLOR = {
  INFO: "var(--info)",
  WARNING: "var(--warning)",
  ERROR: "var(--error)",
  CRITICAL: "var(--critical)",
};

export default function LogDetailModal({ log, onClose }) {
  if (!log) return null;

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <span style={{
            ...styles.badge,
            color: LEVEL_COLOR[log.nivel],
            borderColor: LEVEL_COLOR[log.nivel],
          }}>
            {log.nivel}
          </span>
          <button style={styles.closeBtn} onClick={onClose} aria-label="Fechar">✕</button>
        </div>

        <h3 style={styles.title}>{log.componente}</h3>

        <div style={styles.grid}>
          <div style={styles.field}>
            <span style={styles.label}>ID</span>
            <span style={styles.value}>#{log.id}</span>
          </div>
          <div style={styles.field}>
            <span style={styles.label}>Timestamp</span>
            <span style={styles.value}>{log.timestamp}</span>
          </div>
          <div style={styles.field}>
            <span style={styles.label}>Origem</span>
            <span style={styles.value}>{log.origem || "—"}</span>
          </div>
          <div style={styles.field}>
            <span style={styles.label}>Recebido em</span>
            <span style={styles.value}>{log.criado_em || "—"}</span>
          </div>
        </div>

        <div style={styles.field}>
          <span style={styles.label}>Mensagem / stack trace</span>
          <pre style={styles.trace}>{log.mensagem}</pre>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px",
    zIndex: 1000,
  },
  modal: {
    background: "var(--panel-2)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "20px",
    width: "100%",
    maxWidth: "560px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: {
    border: "1px solid",
    borderRadius: "4px",
    padding: "2px 10px",
    fontSize: "11px",
    fontWeight: 600,
    letterSpacing: "0.03em",
  },
  closeBtn: {
    background: "transparent",
    border: "none",
    color: "var(--text-dim)",
    fontSize: "16px",
    cursor: "pointer",
    padding: "4px 8px",
  },
  title: {
    margin: "12px 0 16px",
    fontSize: "16px",
    color: "var(--text)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "12px",
    marginBottom: "16px",
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    marginBottom: "12px",
  },
  label: {
    fontSize: "11px",
    color: "var(--text-dim)",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
  },
  value: {
    fontSize: "13px",
    color: "var(--text)",
  },
  trace: {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "6px",
    padding: "12px",
    fontSize: "12px",
    color: "var(--text)",
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
    fontFamily: "'Fira Code', 'Courier New', monospace",
    margin: 0,
  },
};
