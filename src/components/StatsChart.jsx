import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";

const COLOR_BY_LEVEL = {
  INFO: "#4a90d9",
  WARNING: "#e0a326",
  ERROR: "#e0622f",
  CRITICAL: "#e0313f",
};

export function SeverityBarChart({ counts }) {
  const data = Object.entries(counts || {}).map(([nivel, total]) => ({ nivel, total }));

  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>Eventos por Severidade</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#232c37" />
          <XAxis dataKey="nivel" stroke="#8592a1" fontSize={12} />
          <YAxis stroke="#8592a1" fontSize={12} allowDecimals={false} />
          <Tooltip
            contentStyle={{ background: "#161d26", border: "1px solid #232c37" }}
            labelStyle={{ color: "#d6dde5" }}
          />
          <Bar dataKey="total" radius={[4, 4, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.nivel} fill={COLOR_BY_LEVEL[entry.nivel] || "#4a90d9"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ComponentBarChart({ porComponente }) {
  const data = (porComponente || []).map((c) => ({ componente: c.componente, total: c.total }));

  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>Eventos por Componente</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#232c37" />
          <XAxis type="number" stroke="#8592a1" fontSize={12} allowDecimals={false} />
          <YAxis type="category" dataKey="componente" stroke="#8592a1" fontSize={12} width={120} />
          <Tooltip
            contentStyle={{ background: "#161d26", border: "1px solid #232c37" }}
            labelStyle={{ color: "#d6dde5" }}
          />
          <Bar dataKey="total" fill="#4a90d9" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const styles = {
  panel: {
    background: "var(--panel)",
    border: "1px solid var(--border)",
    borderRadius: "10px",
    padding: "16px",
  },
  title: {
    margin: "0 0 12px 0",
    fontSize: "14px",
    color: "var(--text-dim)",
    fontWeight: 500,
  },
};
