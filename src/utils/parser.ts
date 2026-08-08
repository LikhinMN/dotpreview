export interface ParsedSwayConfig {
  gaps: {
    inner: number;
    outer: number;
  };
  defaultBorder: number;
  colors: {
    focused: { border: string; background: string; text: string };
    unfocused: { border: string; background: string; text: string };
  };
  rules: Array<{
    criteria: string; // e.g. class="Firefox"
    border?: number;
  }>;
}

export function parseSwayConfig(config: string): ParsedSwayConfig {
  const result: ParsedSwayConfig = {
    gaps: { inner: 0, outer: 0 },
    defaultBorder: 2,
    colors: {
      focused: { border: '#4c7899', background: '#285577', text: '#ffffff' },
      unfocused: { border: '#333333', background: '#222222', text: '#888888' },
    },
    rules: []
  };

  const lines = config.split('\n');
  const variables: Record<string, string> = {};

  for (let line of lines) {
    let trimmed = line.trim();
    if (trimmed.startsWith('#') || trimmed.length === 0) continue;

    // Extract variables
    if (trimmed.startsWith('set ')) {
      // e.g. set $mod Mod4
      // e.g. set $mauve #c6a0f6
      const parts = trimmed.split(/\s+/);
      if (parts.length >= 3) {
        variables[parts[1]] = parts[2];
      }
      continue;
    }

    // Substitute variables in the line
    // Regex matches variables like $var (word characters)
    trimmed = trimmed.replace(/\$[a-zA-Z0-9_]+/g, (match) => {
      return variables[match] !== undefined ? variables[match] : match;
    });

    // Parse gaps
    if (trimmed.startsWith('gaps inner')) {
      const parts = trimmed.split(/\s+/);
      result.gaps.inner = parseInt(parts[2], 10) || 0;
    } else if (trimmed.startsWith('gaps outer')) {
      const parts = trimmed.split(/\s+/);
      result.gaps.outer = parseInt(parts[2], 10) || 0;
    }
    
    // Parse default border
    else if (trimmed.startsWith('default_border pixel')) {
      const parts = trimmed.split(/\s+/);
      result.defaultBorder = parseInt(parts[2], 10) || 0;
    }

    // Parse colors
    else if (trimmed.startsWith('client.focused ')) {
      const parts = trimmed.split(/\s+/);
      if (parts.length >= 4) {
        result.colors.focused = { border: parts[1], background: parts[2], text: parts[3] };
      }
    }
    else if (trimmed.startsWith('client.unfocused ')) {
      const parts = trimmed.split(/\s+/);
      if (parts.length >= 4) {
        result.colors.unfocused = { border: parts[1], background: parts[2], text: parts[3] };
      }
    }

    // Parse rules
    else if (trimmed.startsWith('for_window')) {
      // for_window [class="Firefox"] border pixel 2
      const match = trimmed.match(/for_window\s+\[(.*?)\]\s+(.*)/);
      if (match) {
        const criteria = match[1];
        const command = match[2];
        const rule: any = { criteria };
        if (command.startsWith('border pixel')) {
          const px = command.split(/\s+/)[2];
          rule.border = parseInt(px, 10) || 0;
        }
        result.rules.push(rule);
      }
    }
  }

  return result;
}

export interface ParsedWaybarConfig {
  layer?: string;
  position?: string;
  modulesLeft?: string[];
  modulesCenter?: string[];
  modulesRight?: string[];
  height?: number;
}

export function parseWaybarConfig(config: string): ParsedWaybarConfig {
  try {
    // Strip JSONC comments safely (ignoring URLs inside strings)
    const jsonStr = config.replace(/\\"|"(?:\\"|[^"])*"|(\/\/.*|\/\*[\s\S]*?\*\/)/g, (m, g) => g ? "" : m);
    // Also remove trailing commas before closing braces/brackets, which is a common JSONC feature
    const cleanJson = jsonStr.replace(/,(\s*[}\]])/g, '$1');
    
    const parsed = JSON.parse(cleanJson);
    return {
      layer: parsed.layer || 'top',
      position: parsed.position || 'top',
      modulesLeft: parsed["modules-left"] || [],
      modulesCenter: parsed["modules-center"] || [],
      modulesRight: parsed["modules-right"] || [],
      height: parsed.height || 30,
    };
  } catch (e) {
    return { modulesLeft: [], modulesCenter: [], modulesRight: [], height: 30 };
  }
}
