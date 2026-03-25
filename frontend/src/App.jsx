import React, { useState, useCallback, useRef } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import InputNode from "./InputNode";
import ResultNode from "./ResultNode";

// ── Node type registry ───────────────────────────────────────────────────────
const nodeTypes = {
  inputNode: InputNode,
  resultNode: ResultNode,
};

// ── Initial graph state ──────────────────────────────────────────────────────
const initialNodes = [
  {
    id: "1",
    type: "inputNode",
    position: { x: 60, y: 180 },
    data: { prompt: "", onPromptChange: () => {} },
  },
  {
    id: "2",
    type: "resultNode",
    position: { x: 500, y: 160 },
    data: { response: "", loading: false },
  },
];

const initialEdges = [
  {
    id: "e1-2",
    source: "1",
    target: "2",
    animated: false,
    style: { stroke: "#7c3aed", strokeWidth: 2 },
  },
];

// ── App ───────────────────────────────────────────────────────────────────────
export default function App() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [loading, setLoading] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null); // null | 'saving' | 'saved' | 'error'
  const [toast, setToast] = useState(null);

  const promptRef = useRef("");
  const responseRef = useRef("");

  // Keep promptRef in sync via node data callback
  const handlePromptChange = useCallback((value) => {
    promptRef.current = value;
    setNodes((nds) =>
      nds.map((n) =>
        n.id === "1"
          ? { ...n, data: { ...n.data, prompt: value, onPromptChange: handlePromptChange } }
          : n
      )
    );
  }, [setNodes]);

  // Inject callback into node on first render
  React.useEffect(() => {
    setNodes((nds) =>
      nds.map((n) =>
        n.id === "1"
          ? { ...n, data: { ...n.data, onPromptChange: handlePromptChange } }
          : n
      )
    );
  }, []);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Run Flow ──────────────────────────────────────────────────────────────
  const handleRun = async () => {
    const prompt = promptRef.current.trim();
    if (!prompt) {
      showToast("Please type a prompt first!", "error");
      return;
    }

    setLoading(true);
    responseRef.current = "";

    // Set animated edge + loading result node
    setEdges((eds) =>
      eds.map((e) => ({ ...e, animated: true, style: { stroke: "#7c3aed", strokeWidth: 2 } }))
    );
    setNodes((nds) =>
      nds.map((n) =>
        n.id === "2" ? { ...n, data: { response: "", loading: true } } : n
      )
    );

    try {
      const res = await fetch("/api/ask-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Unknown error");

      responseRef.current = data.response;

      setNodes((nds) =>
        nds.map((n) =>
          n.id === "2" ? { ...n, data: { response: data.response, loading: false } } : n
        )
      );
      setEdges((eds) =>
        eds.map((e) => ({ ...e, animated: false, style: { stroke: "#06b6d4", strokeWidth: 2 } }))
      );
      showToast("Response received ✓");
    } catch (err) {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === "2"
            ? { ...n, data: { response: "⚠ Error: " + err.message, loading: false } }
            : n
        )
      );
      setEdges((eds) =>
        eds.map((e) => ({ ...e, animated: false, style: { stroke: "#ef4444", strokeWidth: 2 } }))
      );
      showToast("Error: " + err.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // ── Save to MongoDB ───────────────────────────────────────────────────────
  const handleSave = async () => {
    const prompt = promptRef.current.trim();
    const response = responseRef.current.trim();

    if (!prompt || !response) {
      showToast("Run the flow first before saving!", "error");
      return;
    }

    setSaveStatus("saving");
    try {
      const res = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, response }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSaveStatus("saved");
      showToast("Saved to MongoDB ✓");
      setTimeout(() => setSaveStatus(null), 2000);
    } catch (err) {
      setSaveStatus("error");
      showToast("Save failed: " + err.message, "error");
      setTimeout(() => setSaveStatus(null), 2000);
    }
  };

  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={styles.root}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.logo}>
          <span style={styles.logoMark}>◈</span>
          <span style={styles.logoText}>AI<span style={styles.logoAccent}>FLOW</span></span>
        </div>
        <p style={styles.subtitle}>Prompt → AI → Result, visualized as a flow graph</p>
        <div style={styles.actions}>
          <button
            style={{
              ...styles.btn,
              ...styles.btnPrimary,
              opacity: loading ? 0.6 : 1,
              cursor: loading ? "not-allowed" : "pointer",
            }}
            onClick={handleRun}
            disabled={loading}
          >
            {loading ? "⟳ Running..." : "▶ Run Flow"}
          </button>
          <button
            style={{
              ...styles.btn,
              ...styles.btnSecondary,
              opacity: saveStatus === "saving" ? 0.6 : 1,
              cursor: saveStatus === "saving" ? "not-allowed" : "pointer",
              ...(saveStatus === "saved" ? { borderColor: "#10b981", color: "#10b981" } : {}),
              ...(saveStatus === "error" ? { borderColor: "#ef4444", color: "#ef4444" } : {}),
            }}
            onClick={handleSave}
            disabled={saveStatus === "saving"}
          >
            {saveStatus === "saving"
              ? "⟳ Saving..."
              : saveStatus === "saved"
              ? "✓ Saved"
              : saveStatus === "error"
              ? "✗ Failed"
              : "⊞ Save to DB"}
          </button>
        </div>
      </header>

      {/* React Flow Canvas */}
      <div style={styles.canvas}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
        >
          <Background
            color="#1e1e2e"
            gap={24}
            size={1.5}
            style={{ background: "#0a0a0f" }}
          />
          <Controls style={{ background: "#12121a", border: "1px solid #2a2a3d" }} />
          <MiniMap
            nodeColor={(n) => (n.type === "inputNode" ? "#7c3aed" : "#06b6d4")}
            style={{ background: "#12121a", border: "1px solid #2a2a3d" }}
          />
        </ReactFlow>
      </div>

      {/* Toast */}
      {toast && (
        <div
          style={{
            ...styles.toast,
            background: toast.type === "error" ? "#1a0f0f" : "#0f1a14",
            borderColor: toast.type === "error" ? "#ef4444" : "#10b981",
            color: toast.type === "error" ? "#ef4444" : "#10b981",
          }}
        >
          {toast.msg}
        </div>
      )}
    </div>
  );
}

// ── Styles ───────────────────────────────────────────────────────────────────
const styles = {
  root: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    background: "#0a0a0f",
    fontFamily: "'Space Mono', monospace",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "24px",
    padding: "14px 24px",
    borderBottom: "1px solid #1c1c28",
    background: "rgba(12,12,20,0.95)",
    backdropFilter: "blur(12px)",
    zIndex: 10,
    flexWrap: "wrap",
  },
  logo: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  logoMark: {
    color: "#7c3aed",
    fontSize: "22px",
  },
  logoText: {
    fontSize: "18px",
    fontFamily: "'Syne', sans-serif",
    fontWeight: 800,
    letterSpacing: "0.1em",
    color: "#e8e8f0",
  },
  logoAccent: {
    color: "#7c3aed",
  },
  subtitle: {
    fontSize: "11px",
    color: "#6b7280",
    flex: 1,
    letterSpacing: "0.05em",
  },
  actions: {
    display: "flex",
    gap: "10px",
  },
  btn: {
    fontFamily: "'Space Mono', monospace",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.05em",
    padding: "8px 18px",
    borderRadius: "6px",
    border: "1px solid",
    cursor: "pointer",
    transition: "all 0.15s ease",
  },
  btnPrimary: {
    background: "linear-gradient(135deg, #7c3aed, #6d28d9)",
    borderColor: "#7c3aed",
    color: "#fff",
    boxShadow: "0 0 20px rgba(124,58,237,0.3)",
  },
  btnSecondary: {
    background: "transparent",
    borderColor: "#2a2a3d",
    color: "#9ca3af",
  },
  canvas: {
    flex: 1,
    position: "relative",
  },
  toast: {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    padding: "10px 18px",
    borderRadius: "8px",
    border: "1px solid",
    fontSize: "12px",
    fontWeight: 700,
    letterSpacing: "0.05em",
    zIndex: 100,
    animation: "fadeIn 0.2s ease",
    boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
  },
};