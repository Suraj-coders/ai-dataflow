import React from "react";
import { Handle, Position } from "@xyflow/react";

const InputNode = ({ data }) => {
  return (
    <div style={styles.wrapper}>
      <div style={styles.header}>
        <span style={styles.tag}>INPUT</span>
        <span style={styles.icon}>✦</span>
      </div>
      <p style={styles.label}>Your Prompt</p>
      <textarea
        style={styles.textarea}
        value={data.prompt}
        onChange={(e) => data.onPromptChange(e.target.value)}
        placeholder="Ask me anything..."
        rows={4}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={handleStyle}
      />
    </div>
  );
};

const styles = {
  wrapper: {
    background: "linear-gradient(135deg, #12121a 0%, #1c1c28 100%)",
    border: "1px solid #2a2a3d",
    borderRadius: "12px",
    padding: "16px",
    width: "280px",
    boxShadow: "0 0 30px rgba(124, 58, 237, 0.15), inset 0 1px 0 rgba(255,255,255,0.05)",
    fontFamily: "'Space Mono', monospace",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "8px",
  },
  tag: {
    fontSize: "10px",
    letterSpacing: "0.2em",
    color: "#7c3aed",
    fontWeight: 700,
    background: "rgba(124,58,237,0.1)",
    padding: "2px 8px",
    borderRadius: "4px",
    border: "1px solid rgba(124,58,237,0.3)",
  },
  icon: {
    color: "#7c3aed",
    fontSize: "14px",
  },
  label: {
    fontSize: "11px",
    color: "#6b7280",
    marginBottom: "10px",
    letterSpacing: "0.05em",
  },
  textarea: {
    width: "100%",
    background: "rgba(0,0,0,0.3)",
    border: "1px solid #2a2a3d",
    borderRadius: "8px",
    color: "#e8e8f0",
    fontFamily: "'Space Mono', monospace",
    fontSize: "12px",
    padding: "10px",
    resize: "none",
    outline: "none",
    lineHeight: "1.6",
    transition: "border-color 0.2s",
  },
};

const handleStyle = {
  width: "12px",
  height: "12px",
  background: "#7c3aed",
  border: "2px solid #0a0a0f",
  right: "-6px",
};

export default InputNode;