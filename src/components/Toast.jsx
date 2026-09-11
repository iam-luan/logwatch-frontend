export default function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div style={styles.container}>
      {toasts.map((t) => (
        <div key={t.id} style={styles.toast} onClick={() => onDismiss(t.id)}>
          <span style={styles.icon}>🚨</span>
          <div style={styles.body}>
            <div style={styles.title}>Novo evento crítico</div>
            <div style={styles.text}>
              <strong>{t.componente}</strong> — {t.descricao}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const styles = {
  container: {
    position: "fixed",
    top: "20px",
    right: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    zIndex: 1100,
    maxWidth: "340px",
  },
  toast: {
    display: "flex",
    gap: "10px",
    alignItems: "flex-start",
    background: "var(--panel-2)",
    border: "1px solid var(--critical)",
    boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
    borderRadius: "8px",
    padding: "12px 14px",
    cursor: "pointer",
    animation: "toast-in 0.25s ease-out",
  },
  icon: {
    fontSize: "18px",
    lineHeight: 1,
  },
  body: {
    display: "flex",
    flexDirection: "column",
    gap: "2px",
  },
  title: {
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--critical)",
  },
  text: {
    fontSize: "12px",
    color: "var(--text)",
    lineHeight: 1.4,
  },
};
