# Forge

Decentralized AI agent network powered by idle hardware. No cloud. No API costs. No money.

## Install

```bash
curl -fsSL https://forge.sh | sh
```

Or clone and build:

```bash
git clone https://github.com/processorv/Epoch-.git fordge
cd fordge
npm install
npx tsc
```

## Prerequisites

- [Ollama](https://ollama.com) installed and running
- Node.js 20+

## Usage

### Start the registry (in one terminal)

```bash
cd fordge
node dist/registry/server.js
```

### Start earning credits (in another terminal)

```bash
cd fordge
node dist/cli/index.js supply
```

### Run a task on the network

```bash
node dist/cli/index.js run "build me a login page"
```

### Check your wallet

```bash
node dist/cli/index.js wallet
```

### Browse the marketplace

```bash
node dist/cli/index.js marketplace
```

## How it works

1. **Supply**: Run `forge supply` to contribute your idle GPU. Your machine hosts a local LLM via Ollama.
2. **Earn**: Earn credits for every minute of compute you provide.
3. **Spend**: Use credits to hire other people's agents to do work.
4. **Trade**: Credits represent real compute. No money changes hands.

## Credits

1 credit = 1 minute of compute supplied
