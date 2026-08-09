"use client";

import { useState } from "react";
import Editor from "@monaco-editor/react";
import { Panel, Group as PanelGroup, Separator as PanelResizeHandle } from "react-resizable-panels";
import { PreviewPane } from "../components/PreviewPane";
import styles from "./page.module.css";

type Tab = "sway" | "waybarConfig" | "waybarCss";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("sway");
  
  const [swayConfig, setSwayConfig] = useState(`# --- DotPreview Premium Rice (Catppuccin) ---
# Play around with variables to see live updates!
set $base      "#24273a" # Base color with quotes
set $surface0  #363a4f
set $text      #cad3f5
set $mauve     #c6a0f6
set $pink      #f5bde6
set $rosewater #f4dbd6
set $red       #ed8796

# Desktop Layout
gaps inner \\
  12
gaps outer 16
default_border pixel 3

# Colors:                 border     bground  text   indicator  child_border
client.focused            $mauve     $base    $text  $rosewater $mauve
client.unfocused          $surface0  $base    $text  $rosewater $surface0

# Window Rules (Spawn 'Firefox' or 'Spotify'!)
for_window [class="Firefox"] border pixel 4
for_window [class="Spotify"] border pixel 1`);
  
  const [waybarConfig, setWaybarConfig] = useState(`[
  // Main Bar
  {
    "layer": "top",
    "position": "top",
    "height": 40,
    "modules-left": ["sway/workspaces", "sway/mode"],
    "modules-center": ["clock"],
    /* Trailing comma testing */
    "modules-right": ["network", "pulseaudio", "battery", "tray"],
  }
]`);
  
  const [waybarCss, setWaybarCss] = useState(`@define-color base #24273a;
@define-color text #cad3f5;
@define-color hover #c6a0f6;
@define-color module_bg #363a4f;

* {
  font-family: monospace;
  font-size: 14px;
}

window#waybar {
  background-color: @base;
  color: @text;
  border-radius: 12px;
  margin: 12px 16px;
  padding: 6px 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.module {
  padding: 4px 16px;
  margin: 0 4px;
  border-radius: 8px;
  background-color: @module_bg;
  transition: all 0.3s ease;
  cursor: pointer;
}

.module:hover {
  background-color: @hover;
  color: @base;
  box-shadow: 0 4px 8px rgba(198, 160, 246, 0.3);
}

.module-sway\\/workspaces {
  background-color: #8aadf4;
  color: @base;
  font-weight: bold;
}`);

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
          <PreviewPane 
            swayConfigStr={swayConfig} 
            waybarConfigStr={waybarConfig} 
            waybarCssStr={waybarCss} 
          />
        </Panel>
      </PanelGroup>
    </main>
  );
}
