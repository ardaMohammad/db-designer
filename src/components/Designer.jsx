import React, { useCallback, useEffect, useState } from "react";
import ReactFlow, {
  ReactFlowProvider,
  MiniMap,
  Controls,
  Background,
  addEdge,
  useNodesState,
  useEdgesState,
} from "react-flow-renderer";

/*
  Designer:
  - نگهداری nodes/edges با useNodesState/useEdgesState
  - onConnect باز یک مودال برای انتخاب field mapping باز می‌کند
*/

function FieldMappingModal({ open, sourceNode, targetNode, onCancel, onConfirm }) {
  const [fromField, setFromField] = useState("");
  const [toField, setToField] = useState("");

  useEffect(() => {
    if (open) {
      setFromField(sourceNode?.data?.fields?.[0]?.name || "");
      setToField(targetNode?.data?.fields?.[0]?.name || "");
    }
  }, [open, sourceNode, targetNode]);

  if (!open) return null;

  return (
    <div style={{
      position: "fixed",
      left: 0, top: 0, right: 0, bottom: 0,
      backgroundColor: "rgba(0,0,0,0.35)",
      display: "flex", justifyContent: "center", alignItems: "center", zIndex: 9999
    }}>
      <div style={{ width: 520, background: "white", borderRadius: 8, padding: 16 }}>
        <h3 style={{ marginTop: 0 }}>تعریف رابطه بین جدول‌ها</h3>
        <div style={{ display: "flex", gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: "#444" }}>از جدول: <strong>{sourceNode?.data?.label}</strong></div>
            <select value={fromField} onChange={e => setFromField(e.target.value)} style={{ width: "100%", padding: 8, marginTop: 8 }}>
              {(sourceNode?.data?.fields || []).map(f => <option key={f.id} value={f.name}>{f.name} {f.isPK ? "(PK)" : ""}</option>)}
            </select>
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: "#444" }}>به جدول: <strong>{targetNode?.data?.label}</strong></div>
            <select value={toField} onChange={e => setToField(e.target.value)} style={{ width: "100%", padding: 8, marginTop: 8 }}>
              {(targetNode?.data?.fields || []).map(f => <option key={f.id} value={f.name}>{f.name} {f.isPK ? "(PK)" : ""}</option>)}
            </select>
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 12 }}>
          <button onClick={onCancel} style={{ padding: "8px 10px", background: "#eee", borderRadius: 6 }}>انصراف</button>
          <button onClick={() => onConfirm({ fromField, toField })} style={{ padding: "8px 10px", background: "#2563eb", color: "white", borderRadius: 6 }}>ایجاد رابطه</button>
        </div>
      </div>
    </div>
  );
}

export default function Designer({ data, setData, pushHistory }) {
  const [nodes, setNodes, onNodesChange] = useNodesState(data.nodes || []);
  const [edges, setEdges, onEdgesChange] = useEdgesState(data.edges || []);
  const [mappingModal, setMappingModal] = useState({ open: false, source: null, target: null, pendingParams: null });

  // sync parent data when nodes/edges change
  useEffect(() => {
    setData({ nodes, edges });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes, edges]);

  // if empty, add a sample node so UI نمایش داده شود
  useEffect(() => {
    if (!nodes || nodes.length === 0) {
      const sampleNode = {
        id: "sample_1",
        type: "default",
        position: { x: 60, y: 60 },
        data: { label: "جدول نمونه", fields: [{ id: "f1", name: "id", type: "int", isPK: true }] }
      };
      setNodes([sampleNode]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onConnect = useCallback((params) => {
    // params: { source, target, sourceHandle, targetHandle }
    const sourceNode = nodes.find(n => n.id === params.source);
    const targetNode = nodes.find(n => n.id === params.target);
    if (!sourceNode || !targetNode) return;

    // open mapping modal
    setMappingModal({ open: true, source: sourceNode, target: targetNode, pendingParams: params });
  }, [nodes]);

  const confirmMapping = ({ fromField, toField }) => {
    const params = mappingModal.pendingParams;
    const newEdge = {
      id: `e_${Math.random().toString(36).slice(2,9)}`,
      source: params.source,
      target: params.target,
      animated: false,
      data: { fieldMapping: { fromField, toField } },
      style: { stroke: "#1e40af" }
    };
    setEdges(eds => addEdge(newEdge, eds));
    setData(d => ({ ...d, edges: addEdge(newEdge, d.edges || []) }));
    pushHistory("add_relation", { edgeId: newEdge.id, mapping: newEdge.data.fieldMapping });
    setMappingModal({ open: false, source: null, target: null, pendingParams: null });
  };

  const cancelMapping = () => {
    setMappingModal({ open: false, source: null, target: null, pendingParams: null });
  };

  const onElementsRemove = useCallback((elementsToRemove) => {
    // use nodeIds and edgeIds to remove from state
    const nodeIdsToRemove = elementsToRemove.filter(el => el.id && el.source === undefined).map(n => n.id);
    const edgeIdsToRemove = elementsToRemove.filter(el => el.source !== undefined).map(e => e.id);

    const newNodes = nodes.filter(n => !nodeIdsToRemove.includes(n.id));
    const newEdges = edges.filter(e => !edgeIdsToRemove.includes(e.id) && !nodeIdsToRemove.includes(e.source) && !nodeIdsToRemove.includes(e.target));

    setNodes(newNodes);
    setEdges(newEdges);
    setData({ nodes: newNodes, edges: newEdges });

    pushHistory("remove_elements", { nodeIds: nodeIdsToRemove, edgeIds: edgeIdsToRemove });
  }, [nodes, edges, setData, pushHistory, setNodes, setEdges]);

  const onNodeDoubleClick = useCallback((event, node) => {
    const newName = prompt("نام جدول جدید:", node.data.label);
    if (!newName) return;
    const newNodes = nodes.map(n => n.id === node.id ? { ...n, data: { ...n.data, label: newName } } : n);
    setNodes(newNodes);
    setData(d => ({ ...d, nodes: newNodes }));
    pushHistory("rename_table", { nodeId: node.id, newName });
  }, [nodes, setNodes, setData, pushHistory]);

  const onNodeDragStop = useCallback((event, node) => {
    const newNodes = nodes.map(n => n.id === node.id ? node : n);
    setNodes(newNodes);
    setData(d => ({ ...d, nodes: newNodes }));
    pushHistory("move_table", { nodeId: node.id, position: node.position });
  }, [nodes, setNodes, setData, pushHistory]);

  return (
    <div style={{ flex: 1, height: "100%" }}>
      <ReactFlowProvider>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onElementsRemove={onElementsRemove}
          onNodeDoubleClick={onNodeDoubleClick}
          onNodeDragStop={onNodeDragStop}
          fitView
          style={{ width: "100%", height: "100%" }}
        >
          <MiniMap />
          <Controls />
          <Background gap={16} variant="dots" />
        </ReactFlow>

        <FieldMappingModal
          open={mappingModal.open}
          sourceNode={mappingModal.source}
          targetNode={mappingModal.target}
          onCancel={cancelMapping}
          onConfirm={confirmMapping}
        />
      </ReactFlowProvider>
    </div>
  );
}
