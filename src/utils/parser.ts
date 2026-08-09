import { parse as parseJsonc } from 'jsonc-parser';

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
    criteria: string;
    border?: number;
  }>;
}

function stripComments(line: string): string {
  let inDoubleQuote = false;
  let inSingleQuote = false;
  let escapeNext = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (char === '\\') {
      escapeNext = true;
      continue;
    }
    if (char === '"' && !inSingleQuote) {
      inDoubleQuote = !inDoubleQuote;
    }
    if (char === "'" && !inDoubleQuote) {
      inSingleQuote = !inSingleQuote;
    }
    if (char === '#' && !inDoubleQuote && !inSingleQuote) {
      return line.slice(0, i).trim();
    }
  }
  return line.trim();
}

function stripQuotes(val: string): string {
  if (!val) return val;
  if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
    return val.slice(1, -1);
  }
  return val;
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

  const rawLines = config.split('\n');
  const lines: string[] = [];
  
  // Handle line continuations
  let currentLine = "";
  for (let line of rawLines) {
    if (line.endsWith('\\')) {
      currentLine += line.slice(0, -1) + " ";
    } else {
      currentLine += line;
      lines.push(currentLine);
      currentLine = "";
    }
  }

  const variables: Record<string, string> = {};

  for (let line of lines) {
    const stripped = stripComments(line).trim();
    if (!stripped) continue;

    // Substitute variables (sort by length descending to prevent $color matching inside $color_light)
    let substituted = stripped;
    const sortedVars = Object.keys(variables).sort((a, b) => b.length - a.length);
    for (const v of sortedVars) {
      substituted = substituted.split(v).join(variables[v]);
    }

    const parts = substituted.split(/\s+/);
    if (parts.length === 0) continue;

    const cmd = parts[0];

    if (cmd === 'set' && parts.length >= 3) {
      const varName = parts[1];
      const varValue = stripQuotes(parts.slice(2).join(' '));
      variables[varName] = varValue;
    }
    else if (cmd === 'gaps') {
      if (parts[1] === 'inner') result.gaps.inner = parseInt(parts[2], 10) || 0;
      else if (parts[1] === 'outer') result.gaps.outer = parseInt(parts[2], 10) || 0;
    }
    else if (cmd === 'default_border') {
      if (parts[1] === 'pixel') result.defaultBorder = parseInt(parts[2], 10) || 0;
    }
    else if (cmd === 'client.focused' && parts.length >= 4) {
      result.colors.focused = { border: stripQuotes(parts[1]), background: stripQuotes(parts[2]), text: stripQuotes(parts[3]) };
    }
    else if (cmd === 'client.unfocused' && parts.length >= 4) {
      result.colors.unfocused = { border: stripQuotes(parts[1]), background: stripQuotes(parts[2]), text: stripQuotes(parts[3]) };
    }
    else if (cmd === 'for_window') {
      const match = substituted.match(/for_window\s+\[(.*?)\]\s+(.*)/);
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
    let parsed = parseJsonc(config);
    if (Array.isArray(parsed)) {
      parsed = parsed[0] || {};
    }
    return {
      layer: parsed?.layer || 'top',
      position: parsed?.position || 'top',
      modulesLeft: parsed?.["modules-left"] || [],
      modulesCenter: parsed?.["modules-center"] || [],
      modulesRight: parsed?.["modules-right"] || [],
      height: parsed?.height || 30,
    };
  } catch (e) {
    return { modulesLeft: [], modulesCenter: [], modulesRight: [], height: 30 };
  }
}
