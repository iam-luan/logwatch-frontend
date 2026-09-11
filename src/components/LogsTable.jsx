const LEVEL_COLOR = {
  INFO: "var(--info)",
  WARNING: "var(--warning)",
  ERROR: "var(--error)",
  CRITICAL: "var(--critical)",
};

export default function LogsTable({ logs, keyword, onKeywordChange, loading, onRowClick }) {
  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <h3 style={styles.title}>Registros de Log</h3>
        <input
          type="text"
          placeholder="Buscar por palavra-chave ou componente..."
          value={keyword}
          onChange={(e) => onKeywordChange(e.target.value)}
          style={styles.search}
        />
      </div>

      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Timestamp</th>
              <th style={styles.th}>Severidade</th>
              <th style={styles.th}>Componente</th>
              <th style={styles.th}>Mensagem</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={4} style={styles.empty}>Carregando...</td></tr>
            )}
            {!loading && logs.length === 0 && (
              <tr><td colSpan={4} style={styles.empty}>Nenhum log encontrado.</td></tr>
            )}
            {!loading && logs.map((log) => (
              <tr
                key={log.id}
                style={styles.tr}
                onClick={() => onRowClick && onRowClick(log)}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--panel-2)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <td style={styles.td}>{log.timestamp}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge,
                    color: LEVEL_COLOR[log.nivel],
                    borderColor: LEVEL_COLOR[log.nivel],
                  }}>
                    {log.nivel}
                  </span>
                </td>
                <td style={styles.td}>{log.componente}</td>
                <td style={{ ...styles.td, ...styles.msg }}>{log.mensagem}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  panel: {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "16px",
    marginTop: "20px",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "12px",
    gap: "12px",
    flexWrap: "wrap",
  },
  title: {
    margin: 0,
    fontSize: "14px",
    color: "var(--text-dim)",
    fontWeight: 500,
  },
  search: {
    background: "var(--panel-2)",
    border: "1px solid var(--border)",
    borderRadius: "6px",
    padding: "8px 12px",
    color: "var(--text)",
    fontSize: "13px",
    minWidth: "260px",
    outline: "none",
  },
  tableWrapper: {
    overflowX: "auto",
    maxHeight: "420px",
    overflowY: "auto",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "13px",
  },
  th: {
    textAlign: "left",
    padding: "8px 10px",
    color: "var(--text-dim)",
    borderBottom: "1px solid var(--border)",
    position: "sticky",
    top: 0,
    background: "var(--panel)",
  },
  tr: {
    borderBottom: "1px solid var(--border)",
    cursor: "pointer",
  },
  td: {
    padding: "8px 10px",
    color: "var(--text)",
    whiteSpace: "nowrap",
  },
  msg: {
    whiteSpace: "normal",
    maxWidth: "480px",
  },
  badge: {
    border: "1px solid",
    borderRadius: "4px",
    padding: "2px 8px",
    fontSize: "11px",
    fontWeight: 600,
    letterSpacing: "0.03em",
  },
  empty: {
    padding: "20px",
    textAlign: "center",
    color: "var(--text-dim)",
  },
};
