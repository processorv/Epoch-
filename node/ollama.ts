import { exec } from 'child_process';
import { promisify } from 'util';
const execAsync = promisify(exec);

export async function isOllamaRunning(): Promise<boolean> {
  try { await execAsync('ollama list'); return true; }
  catch { return false; }
}

export async function ensureModel(model: string): Promise<void> {
  try { await execAsync(`ollama pull ${model}`); }
  catch (e) { console.error(`Failed to pull ${model}:`, e); }
}

export async function runOllama(model: string, prompt: string): Promise<string> {
  const { stdout } = await execAsync(`ollama run ${model} "${prompt.replace(/"/g, '\\"')}"`);
  return stdout;
}

export async function streamOllama(model: string, prompt: string, onToken: (token: string) => void): Promise<string> {
  const { spawn } = await import('child_process');
  const proc = spawn('ollama', ['run', model], { stdio: ['pipe', 'pipe', 'pipe'] });

  let output = '';
  proc.stdout.on('data', (chunk: Buffer) => {
    const text = chunk.toString();
    output += text;
    onToken(text);
  });

  proc.stdin.write(prompt + '\n');
  proc.stdin.end();

  return new Promise((resolve, reject) => {
    proc.on('close', () => resolve(output));
    proc.on('error', reject);
  });
}
