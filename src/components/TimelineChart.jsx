import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from "recharts";

const LINE_CONFIG = [
  { key: "INFO", color: "#4a90d9" },
  { key: "WARNING", color: "#e0a326" },
  { key: "ERROR", color: "#e0622f" },
  { key: "CRITICAL", color: "#e0313f" },
];

export default function TimelineChart({ data }) {
  const formatted = (data || []).map((d) => ({
    ...d,
    horaLabel: d.hora ? d.hora.slice(11, 16) : d.hora,
  }));

  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>Linha do tempo · eventos por hora</h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={formatted} margin={{ top: 4, right: 12, left: -12, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#232c37" />
          <XAxis dataKey="horaLabel" stroke="#8592a1" fontSize={11} />
          <YAxis stroke="#8592a1" fontSize={11} allowDecimals={false} />
          <Tooltip
            contentStyle={{ background: "#161d26", border: "1px solid #232c37", fontSize: 12 }}
            labelStyle={{ color: "#d6dde5" }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          {LINE_CONFIG.map((cfg) => (
            <Line
              key={cfg.key}
              type="monotone"
              dataKey={cfg.key}
              stroke={cfg.color}
              strokeWidth={2}
              dot={{ r: 2 }}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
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
    marginBottom: "16px",
  },
  title: {
    margin: "0 0 12px 0",
    fontSize: "14px",
    color: "var(--text-dim)",
    fontWeight: 500,
  },
};
