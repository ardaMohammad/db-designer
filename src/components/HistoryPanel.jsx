import React from "react";

export default function HistoryPanel({ history = [], revert, exportHistory }) {
  return (
    <div style={{ width: 260, padding: 12, borderLeft: "1px solid #ddd", display: "flex", flexDirection: "column", gap: 8, overflowY: "auto" }}>
      <h3 style={{ margin: 0 }}>تاریخچه</h3>

      <div style={{ display: "flex", gap: 8 }}>
        <button onClick={exportHistory} style={{ padding: "6px 8px", background: "#16a34a", color: "white", borderRadius: 6, border: "none" }}>خروجی تاریخچه</button>
      </div>

      {history.length === 0 && <div style={{ color: "#666", fontSize: 13 }}>تغیری ثبت نشده</div>}

      {history.slice().reverse().map(h => (
        <div key={h.id} style={{ border: "1px solid #ccc", borderRadius: 6, padding: 8, background: "#fff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 13 }}>
              <div style={{ fontWeight: 600 }}>{h.action}</div>
              <div style={{ color: "#666", fontSize: 12 }}>{new Date(h.timestamp).toLocaleString()}</div>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={() => {
                const w = window.open("", "_blank");
                w.document.write(`<pre>${JSON.stringify(h.snapshot, null, 2)}</pre>`);
                w.document.title = `snapshot-${h.id}`;
              }} style={{ padding: "6px 8px", fontSize: 12 }}>پیش‌نمایش</button>

              <button onClick={() => {
                if (confirm("آیا واقعاً بازگردانی به این نقطه انجام شود؟")) {
                  revert(h);
                }
              }} style={{ padding: "6px 8px", fontSize: 12, background: "#f59e0b", borderRadius: 6, border: "none" }}>
                بازگردانی
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
