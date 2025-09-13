import React, { useState } from "react";
import { v4 as uuidv4 } from "uuid";

/**
 * Sidebar: فرم افزودن جدول با تعریف ستون‌ها
 */
export default function Sidebar({ data, setData, pushHistory }) {
  const [projectName, setProjectName] = useState("db_designer");

  // form state
  const [showForm, setShowForm] = useState(false);
  const [tableName, setTableName] = useState("");
  const [fields, setFields] = useState([
    { id: `f_${uuidv4()}`, name: "id", type: "int", isPK: true },
  ]);

  const openForm = () => {
    setTableName("");
    setFields([{ id: `f_${uuidv4()}`, name: "id", type: "int", isPK: true }]);
    setShowForm(true);
  };

  const addFieldRow = () => {
    setFields((s) => [...s, { id: `f_${uuidv4()}`, name: "", type: "varchar(255)", isPK: false }]);
  };

  const updateField = (idx, patch) => {
    setFields((s) => s.map((f, i) => (i === idx ? { ...f, ...patch } : f)));
  };

  const removeFieldRow = (idx) => {
    setFields((s) => s.filter((_, i) => i !== idx));
  };

  const cancelForm = () => {
    setShowForm(false);
  };

  const submitForm = () => {
    if (!tableName.trim()) {
      alert("لطفاً نام جدول را وارد کنید.");
      return;
    }
    // ensure at least one field
    if (!fields.length) {
      alert("حداقل یک ستون لازم است.");
      return;
    }

    const nodeId = `table_${uuidv4()}`;
    const newNode = {
      id: nodeId,
      type: "table",
      position: { x: 50 + ((data.nodes?.length || 0) * 40), y: 50 + ((data.nodes?.length || 0) * 20) },
      data: {
        label: tableName,
        fields: fields.map(f => ({ ...f })),
      },
    };

    setData((d) => ({ ...d, nodes: [...(d.nodes || []), newNode] }));
    pushHistory("add_table", { tableId: nodeId, name: tableName, fields });
    setShowForm(false);
  };

  const exportJson = () => {
    const payload = JSON.stringify(data, null, 2);
    const blob = new Blob([payload], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectName}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ width: 320, padding: 12, borderRight: "1px solid #ddd", display: "flex", flexDirection: "column", gap: 12 }}>
      <div>
        <h2 style={{ margin: 0 }}>ابزار</h2>
      </div>

      {!showForm && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button style={{ padding: "8px 10px", backgroundColor: "#4f46e5", color: "white", borderRadius: 6, border: "none" }} onClick={openForm}>
            افزودن جدول
          </button>

          <button style={{ padding: "8px 10px", backgroundColor: "#16a34a", color: "white", borderRadius: 6, border: "none" }} onClick={exportJson}>
            خروجی JSON
          </button>
        </div>
      )}

      {showForm && (
        <div style={{ padding: 8, border: "1px solid #ddd", borderRadius: 6, backgroundColor: "#fbfbff" }}>
          <div style={{ marginBottom: 8 }}>
            <label style={{ display: "block", fontSize: 13 }}>نام جدول</label>
            <input value={tableName} onChange={e => setTableName(e.target.value)} style={{ width: "100%", padding: 6, boxSizing: "border-box" }} />
          </div>

          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong>ستون‌ها</strong>
              <button onClick={addFieldRow} style={{ padding: "4px 8px", fontSize: 12 }}>+ ستون</button>
            </div>

            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 8 }}>
              {fields.map((f, idx) => (
                <div key={f.id} style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <input placeholder="نام ستون" value={f.name} onChange={(e) => updateField(idx, { name: e.target.value })} style={{ flex: 1, padding: 6 }} />
                  <input placeholder="نوع" value={f.type} onChange={(e) => updateField(idx, { type: e.target.value })} style={{ width: 120, padding: 6 }} />
                  <label style={{ fontSize: 12 }}>
                    <input type="checkbox" checked={!!f.isPK} onChange={(e) => updateField(idx, { isPK: e.target.checked })} /> PK
                  </label>
                  <button onClick={() => removeFieldRow(idx)} style={{ padding: "4px 6px", fontSize: 12, color: "white", backgroundColor: "#ef4444", border: "none", borderRadius: 4 }}>
                    حذف
                  </button>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button onClick={submitForm} style={{ padding: "8px 10px", backgroundColor: "#2563eb", color: "white", borderRadius: 6, border: "none" }}>
                ثبت جدول
              </button>
              <button onClick={cancelForm} style={{ padding: "8px 10px", backgroundColor: "#e5e7eb", borderRadius: 6, border: "none" }}>
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ marginTop: "auto", fontSize: 12 }}>
        پروژه:
        <div style={{ marginTop: 6 }}>
          <input value={projectName} onChange={e => setProjectName(e.target.value)} style={{ width: "100%", padding: 6 }} />
        </div>
      </div>
    </div>
  );
}
