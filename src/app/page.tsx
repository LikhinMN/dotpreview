"use client";

import { useState } from "react";
import Editor from "@monaco-editor/react";
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from "react-resizable-panels";
import styles from "./page.module.css";

type Tab = "sway" | "waybarConfig" | "waybarCss";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("sway");
  
  const [swayConfig, setSwayConfig] = useState("# Default Sway Config\nset $mod Mod4\ngaps inner 10\ngaps outer 5\n\nfor_window [class=\"Firefox\"] border pixel 2");
  const [waybarConfig, setWaybarConfig] = useState("{\n  \"layer\": \"top\",\n  \"position\": \"top\",\n  \"modules-left\": [\"sway/workspaces\"],\n  \"modules-center\": [\"clock\"],\n  \"modules-right\": [\"tray\"]\n}");
  const [waybarCss, setWaybarCss] = useState("* {\n  font-family: monospace;\n}\nwindow#waybar {\n  background-color: rgba(43, 48, 59, 0.5);\n  border-bottom: 3px solid rgba(100, 114, 125, 0.5);\n  color: #ffffff;\n}");

  const getEditorContent = () => {
    switch (activeTab) {
      case "sway": return swayConfig;
      case "waybarConfig": return waybarConfig;
      case "waybarCss": return waybarCss;
    }
  };

  const getEditorLanguage = () => {
    switch (activeTab) {
      case "sway": return "shell"; // Sway doesn't have a built-in monaco language, shell is close
      case "waybarConfig": return "json";
      case "waybarCss": return "css";
    }
  };

  const handleEditorChange = (value: string | undefined) => {
    if (!value) return;
    switch (activeTab) {
      case "sway": setSwayConfig(value); break;
      case "waybarConfig": setWaybarConfig(value); break;
      case "waybarCss": setWaybarCss(value); break;
    }
  };

  return (
    <main className={styles.main}>
      <PanelGroup direction="horizontal">
        <Panel defaultSize={35} minSize={20}>
          <section className={styles.editorPane}>
            <div className={styles.tabs}>
              <button 
                className={`${styles.tab} ${activeTab === "sway" ? styles.activeTab : ""}`}
                onClick={() => setActiveTab("sway")}
              >
                config (Sway)
              </button>
              <button 
                className={`${styles.tab} ${activeTab === "waybarConfig" ? styles.activeTab : ""}`}
                onClick={() => setActiveTab("waybarConfig")}
              >
                config (Waybar)
              </button>
              <button 
                className={`${styles.tab} ${activeTab === "waybarCss" ? styles.activeTab : ""}`}
                onClick={() => setActiveTab("waybarCss")}
              >
                style.css
              </button>
            </div>
            <div className={styles.editorWrapper}>
              <Editor
                height="100%"
                theme="vs-dark"
                language={getEditorLanguage()}
                value={getEditorContent()}
                onChange={handleEditorChange}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: "var(--font-geist-mono)",
                  padding: { top: 16 },
                  scrollBeyondLastLine: false,
                }}
              />
            </div>
          </section>
        </Panel>

        <PanelResizeHandle className={styles.resizeHandle}>
          <div className={styles.resizeHandleInner} />
        </PanelResizeHandle>

        <Panel minSize={30}>
          <section className={styles.previewPane}>
            <div className={styles.previewHeader}>
              <h2>Live Preview</h2>
              <div className={styles.actions}>
                <button className={styles.actionBtn}>Spawn Window</button>
              </div>
            </div>
            <div className={styles.desktopContainer}>
              {/* We'll implement the actual preview rendering in Phase 3/4 */}
              <div className={styles.desktopPlaceholder}>
                <p>Preview rendering will go here.</p>
              </div>
            </div>
          </section>
        </Panel>
      </PanelGroup>
    </main>
  );
}
