export declare function isOllamaRunning(): Promise<boolean>;
export declare function ensureModel(model: string): Promise<void>;
export declare function runOllama(model: string, prompt: string): Promise<string>;
export declare function streamOllama(model: string, prompt: string, onToken: (token: string) => void): Promise<string>;
