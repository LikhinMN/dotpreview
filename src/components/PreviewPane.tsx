"use client";

import { useMemo, useState } from "react";
import { parseSwayConfig, parseWaybarConfig } from "../utils/parser";
import { ShadowDOM } from "./ShadowDOM";
import styles from "./PreviewPane.module.css";

interface PreviewPaneProps {
  swayConfigStr: string;
  waybarConfigStr: string;
  waybarCssStr: string;
}

export function PreviewPane({ swayConfigStr, waybarConfigStr, waybarCssStr }: PreviewPaneProps) {
  const sway = useMemo(() => parseSwayConfig(swayConfigStr), [swayConfigStr]);
  const waybar = useMemo(() => parseWaybarConfig(waybarConfigStr), [waybarConfigStr]);

  const [windows, setWindows] = useState([{ id: 1, class: "Firefox", title: "Mozilla Firefox" }]);
  const [isSpawning, setIsSpawning] = useState(false);
  const [spawnClass, setSpawnClass] = useState("Firefox");

  const handleSpawn = () => {
    if (!spawnClass.trim()) return;
    setWindows([...windows, { id: Date.now(), class: spawnClass, title: spawnClass }]);
    setIsSpawning(false);
  };

  const handleClose = (id: number) => {
    setWindows(windows.filter(w => w.id !== id));
  };

  // Convert GTK specific tags to standard HTML for the shadow DOM
  // Waybar CSS often targets "window#waybar" which isn't standard HTML.
  const processedCss = useMemo(() => {
    let css = waybarCssStr;
    const defineColorRegex = /@define-color\s+([\w-]+)\s+([^;]+);/g;
    let match;
    const definedColors = new Set<string>();
    let rootVars = "";
    
    while ((match = defineColorRegex.exec(css)) !== null) {
      const [, name, value] = match;
      definedColors.add(name);
      rootVars += `  --${name}: ${value};\n`;
    }
    
    css = css.replace(/@([\w-]+)/g, (fullMatch, name) => {
      if (definedColors.has(name)) {
        return `var(--${name})`;
      }
      return fullMatch;
    });

    if (rootVars) {
      css = `:root {\n${rootVars}}\n` + css;
    }

    return css.replace(/window#waybar/g, '#waybar');
  }, [waybarCssStr]);

  return (
    <section className={styles.previewPane}>
      <div className={styles.previewHeader}>
        <h2>Live Preview</h2>
        <div className={styles.actions}>
          {isSpawning ? (
            <div className={styles.spawnForm}>
              <input 
                autoFocus
                className={styles.spawnInput}
                value={spawnClass}
                onChange={e => setSpawnClass(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSpawn()}
                placeholder="App Class (e.g. Firefox)"
              />
              <button className={styles.actionBtn} onClick={handleSpawn}>Add</button>
              <button className={styles.cancelBtn} onClick={() => setIsSpawning(false)}>Cancel</button>
            </div>
          ) : (
            <button className={styles.actionBtn} onClick={() => setIsSpawning(true)}>Spawn Window</button>
          )}
        </div>
      </div>
      <div className={styles.desktopContainer}>
        <div 
          className={styles.monitor}
          style={{ flexDirection: (waybar.position === 'left' || waybar.position === 'right') ? 'row' : 'column' }}
        >
          
          {(waybar.position === 'top' || waybar.position === 'left') && (
             <Waybar preview={waybar} css={processedCss} />
          )}
          
          <div 
            className={styles.workspace} 
            style={{ 
              paddingTop: sway.gaps.outer,
              paddingBottom: sway.gaps.outer,
              paddingLeft: sway.gaps.outer,
              paddingRight: sway.gaps.outer,
              gap: sway.gaps.inner 
            }}
          >
            {windows.map((w, index) => {
              const rule = sway.rules.find(r => r.criteria === `class="${w.class}"`);
              const borderSize = rule?.border ?? sway.defaultBorder;
              const isFocused = index === windows.length - 1;
              const colors = isFocused ? sway.colors.focused : sway.colors.unfocused;
              
              return (
                <div 
                  key={w.id} 
                  className={styles.window}
                  style={{
                    border: `${borderSize}px solid ${colors.border}`,
                    backgroundColor: colors.background,
                    color: colors.text
                  }}
                >
                  <div className={styles.titlebar}>
                     <span>{w.title}</span>
                     <button className={styles.closeBtn} onClick={() => handleClose(w.id)}>✕</button>
                  </div>
                  <div className={styles.windowContent}>
                     <p>Mock app content: {w.class}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {(waybar.position === 'bottom' || waybar.position === 'right') && (
             <Waybar preview={waybar} css={processedCss} />
          )}

        </div>
      </div>
    </section>
  );
}

function Waybar({ preview, css }: { preview: ReturnType<typeof parseWaybarConfig>, css: string }) {
  // We wrap the bar in a div with id "waybar" to match the CSS.
  // The layout of Waybar modules is usually left/center/right.
  const layoutCss = `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    #waybar {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
    }
    #waybar.position-left, #waybar.position-right {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr auto 1fr;
      height: 100%;
    }
    .modules-left {
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }
    .modules-center {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .modules-right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
    }
    #waybar.position-left .modules-left, #waybar.position-right .modules-left,
    #waybar.position-left .modules-center, #waybar.position-right .modules-center,
    #waybar.position-left .modules-right, #waybar.position-right .modules-right {
      flex-direction: column;
    }
  `;

  const getMockContent = (m: string) => {
    const name = m.replace(/.*\//, '').replace(/#.*/, '');
    switch (name) {
      case 'clock': return '14:30';
      case 'battery': return '🔋 85%';
      case 'network': return '🌐 WLAN';
      case 'pulseaudio': return '🔊 75%';
      case 'cpu': return '💻 12%';
      case 'memory': return '🧠 4GB';
      case 'tray': return '🔽';
      case 'workspaces': return '1 2 3 4';
      case 'mode':
      case 'submap': return 'default';
      case 'backlight': return '☀️ 60%';
      case 'bluetooth': return '🎧 On';
      case 'temperature': return '🌡️ 45°C';
      case 'idle_inhibitor': return '👁️';
      case 'language': return '🇺🇸 EN';
      case 'keyboard-state': return '🔤 CAPS';
      default: 
        if (m.startsWith('custom/')) return '⚙️ ' + name;
        return m;
    }
  };

  return (
    <ShadowDOM css={layoutCss + css}>
      <div id="waybar" className={`position-${preview.position || 'top'}`}>
         <div className="modules-left">
           {preview.modulesLeft?.map((m, i) => {
             const id = m.replace(/.*\//, '').replace(/#.*/, '');
             return <span key={i} id={id} className={`module module-${m.replace(/\//g, '-')}`}>{getMockContent(m)}</span>;
           })}
         </div>
         <div className="modules-center">
           {preview.modulesCenter?.map((m, i) => {
             const id = m.replace(/.*\//, '').replace(/#.*/, '');
             return <span key={i} id={id} className={`module module-${m.replace(/\//g, '-')}`}>{getMockContent(m)}</span>;
           })}
         </div>
         <div className="modules-right">
           {preview.modulesRight?.map((m, i) => {
             const id = m.replace(/.*\//, '').replace(/#.*/, '');
             return <span key={i} id={id} className={`module module-${m.replace(/\//g, '-')}`}>{getMockContent(m)}</span>;
           })}
         </div>
      </div>
    </ShadowDOM>
  );
}
