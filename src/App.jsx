import React, { useEffect, useState } from "react";
import Designer from "./components/Designer";
import Sidebar from "./components/Sidebar";
import HistoryPanel from "./components/HistoryPanel";

export default function App() {
  const [data, setData] = useState(() => {
    try {
      const raw = localStorage.getItem("dbdesigner.data");
      return raw ? JSON.parse(raw) : { nodes: [], edges: [] };
    } catch {
      return { nodes: [], edges: [] };
    }
  });

  const [history, setHistory] = useState(() => {
    try {
      const raw = localStorage.getItem("dbdesigner.history");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("dbdesigner.data", JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    localStorage.setItem("dbdesigner.history", JSON.stringify(history));
  }, [history]);

  const pushHistory = (action, meta = {}) => {
    const entry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      action,
      meta,
      snapshot: JSON.parse(JSON.stringify(data)),
    };
    setHistory((h) => [...h, entry].slice(-500));
  };

  return (
    <div style={{ display: "flex", height: "100%" }}>
      <Sidebar data={data} setData={setData} pushHistory={pushHistory} />
      <Designer data={data} setData={setData} pushHistory={pushHistory} />
      <HistoryPanel
        history={history}
        revert={(entry) => {
          if (!entry) return;
          setData(entry.snapshot);
          pushHistory("revert", { from: entry.id });
        }}
        exportHistory={() => {
          const blob = new Blob([JSON.stringify(history, null, 2)], {
            type: "application/json",
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = "db-designer-history.json";
          a.click();
          URL.revokeObjectURL(url);
        }}
      />
    </div>
  );
}
