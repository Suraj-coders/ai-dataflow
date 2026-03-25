import React from "react";
import { Handle, Position } from "@xyflow/react";

const ResultNode = ({ data }) => {
  const isEmpty = !data.response;
  const isLoading = data.loading;

  return (
    <div style={styles.wrapper}>
      <Handle
        type="target"
        position={Position.Left}
        style={handleStyle}
      />
      <div style={styles.header}>
        <span style={{ ...styles.tag, color: "#06b6d4", background: "rgba(6,182,212,0.1)", borderColor: "rgba(6,182,212,0.3)" }}>
          OUTPUT
        </span>
        <span style={{ ...styles.icon, color: "#06b6d4" }}>◈</span>
      </div>
      <p style={styles.label}>AI Response</p>

      <div style={{
        ...styles.responseBox,
        borderColor: isLoading ? "rgba(6,182,212,0.5)" : "#2a2a3d",
        boxShadow: isLoading ? "0 0 15px rgba(6,182,212,0.15)" : "none",
      }}>
        {isLoading ? (
          <div style={styles.loadingWrap}>
            <div style={styles.dots}>
              <span style={{ ...styles.dot, animationDelay: "0s" }} />
              <span style={{ ...styles.dot, animationDelay: "0.2s" }} />
              <span style={{ ...styles.dot, animationDelay: "0.4s" }} />
            </div>
            <span style={styles.loadingText}>Thinking...</span>
          </div>
        ) : isEmpty ? (
          <p style={styles.placeholder}>Response will appear here after you click Run Flow ↗</p>
        ) : (
          <p style={styles.responseText}>{data.response}</p>
        )}
      </div>

      <style>{`
        @keyframes pulse {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
};

const styles = {
  wrapper: {
    background: "linear-gradient(135deg, #12121a 0%, #1c1c28 100%)",
    border: "1px solid #2a2a3d",
    borderRadius: "12px",
    padding: "16px",
    width: "320px",
    boxShadow: "0 0 30px rgba(6, 182, 212, 0.1), inset 0 1px 0 rgba(255,255,255,0.05)",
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
    fontWeight: 700,
    padding: "2px 8px",
    borderRadius: "4px",
    border: "1px solid",
  },
  icon: {
    fontSize: "14px",
  },
  label: {
    fontSize: "11px",
    color: "#6b7280",
    marginBottom: "10px",
    letterSpacing: "0.05em",
  },
  responseBox: {
    minHeight: "100px",
    maxHeight: "200px",
    overflowY: "auto",
    background: "rgba(0,0,0,0.3)",
    border: "1px solid",
    borderRadius: "8px",
    padding: "10px",
    transition: "border-color 0.3s, box-shadow 0.3s",
  },
  placeholder: {
    color: "#3a3a50",
    fontSize: "11px",
    lineHeight: "1.6",
    fontStyle: "italic",
  },
  responseText: {
    color: "#e8e8f0",
    fontSize: "12px",
    lineHeight: "1.8",
    whiteSpace: "pre-wrap",
  },
  loadingWrap: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    padding: "16px",
  },
  dots: {
    display: "flex",
    gap: "6px",
  },
  dot: {
    display: "inline-block",
    width: "8px",
    height: "8px",
    borderRadius: "50%",
    background: "#06b6d4",
    animation: "pulse 1.4s infinite ease-in-out",
  },
  loadingText: {
    color: "#06b6d4",
    fontSize: "11px",
    letterSpacing: "0.15em",
  },
};

const handleStyle = {
  width: "12px",
  height: "12px",
  background: "#06b6d4",
  border: "2px solid #0a0a0f",
  left: "-6px",
};

export default ResultNode;