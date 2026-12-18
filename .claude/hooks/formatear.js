// Hook PostToolUse: formatea cada archivo que Claude edite.
// Recibe por stdin el JSON del evento de Claude Code.
// Agrega o quita extensiones en FORMATEADORES según el proyecto.
const { execFileSync } = require('child_process');

const FORMATEADORES = {
  // Sin formateador por ahora: cuando se instale Prettier, descomenta las líneas de abajo.
  // Descomenta si el proyecto usa Prettier (instalado en node_modules):
  // '.ts':  ['npx', ['prettier', '--write']],
  // '.tsx': ['npx', ['prettier', '--write']],
};

let entrada = '';
process.stdin.on('data', (c) => (entrada += c));
process.stdin.on('end', () => {
  try {
    const ruta = JSON.parse(entrada)?.tool_input?.file_path || '';
    const ext = Object.keys(FORMATEADORES).find((e) => ruta.endsWith(e));
    if (!ext) return;
    const [cmd, args] = FORMATEADORES[ext];
    execFileSync(cmd, [...args, ruta], { stdio: 'inherit', shell: process.platform === 'win32' });
  } catch (e) {
    // No bloquear a Claude si el formateador falla (p. ej. error de sintaxis).
    process.stderr.write(`hook formatear: ${e.message}\n`);
  }
});
