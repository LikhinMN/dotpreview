const config = `{
  "layer": "top", // Display bar above all application windows
  "url": "http://example.com", /* A multiline
  comment */
  "modules-left": ["custom/media"],
  "custom/media": {
    "format": "{icon} {}",
    "escape": true
  }
}`;

const jsonStr = config.replace(/\\"|"(?:\\"|[^"])*"|(\/\/.*|\/\*[\s\S]*?\*\/)/g, (m, g) => g ? "" : m);
console.log(jsonStr);
console.log(JSON.parse(jsonStr));
