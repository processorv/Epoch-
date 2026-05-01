import os from 'os';
export function detectHardware() {
    const cpus = os.cpus();
    const totalMemGB = Math.round(os.totalmem() / 1024 / 1024 / 1024);
    if (process.platform === 'darwin' && os.arch() === 'arm64') {
        return { vram_gb: 16, model: 'llama3:8b' };
    }
    if (totalMemGB >= 32)
        return { vram_gb: 32, model: 'llama3:70b' };
    if (totalMemGB >= 24)
        return { vram_gb: 24, model: 'mixtral:8x7b' };
    if (totalMemGB >= 16)
        return { vram_gb: 16, model: 'llama3:70b-q4' };
    if (totalMemGB >= 8)
        return { vram_gb: 8, model: 'llama3:8b' };
    if (totalMemGB >= 4)
        return { vram_gb: 4, model: 'phi3:mini' };
    return { vram_gb: 0, model: 'tinyllama:1.1b' };
}
