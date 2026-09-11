const LEVELS = [
  { key: "INFO", label: "Info", color: "var(--info)" },
  { key: "WARNING", label: "Warning", color: "var(--warning)" },
  { key: "ERROR", label: "Error", color: "var(--error)" },
  { key: "CRITICAL", label: "Critical", color: "var(--critical)" },
];

export default function SeverityCards({ counts, activeFilter, onSelect, pulseCritical }) {
  return (
    <div style={styles.grid}>
      {LEVELS.map((lvl) => {
        const isActive = activeFilter === lvl.key;
        const shouldPulse = lvl.key === "CRITICAL" && pulseCritical;
        return (
          <button
            key={lvl.key}
            onClick={() => onSelect(isActive ? null : lvl.key)}
            className={shouldPulse ? "pulse-critical" : ""}
            style={{
              ...styles.card,
              borderColor: isActive ? lvl.color : "var(--border)",
              boxShadow: isActive ? `0 0 0 1px ${lvl.color}` : "none",
            }}
          >
            <span style={{ ...styles.dot, background: lvl.color }} />
            <div style={styles.cardText}>
              <span style={styles.cardLabel}>{lvl.label}</span>
              <span style={styles.cardValue}>{counts?.[lvl.key] ?? 0}</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
    gap: "12px",
    marginBottom: "20px",
  },
  card: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "16px",
    cursor: "pointer",
    textAlign: "left",
  },
  dot: {
    width: "10px",
    height: "10px",
    borderRadius: "50%",
    flexShrink: 0,
  },
  cardText: {
    display: "flex",
    flexDirection: "column",
  },
  cardLabel: {
    fontSize: "12px",
    color: "var(--text-dim)",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  cardValue: {
    fontSize: "22px",
    fontWeight: 600,
    color: "var(--text)",
  },
};
