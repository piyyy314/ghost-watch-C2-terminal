# 🛰️ GHOST-WATCH // HOST TELEMETRY & DEFENSE LAB

**HOST TELEMETRY · SIMULATED SATCOM · AI-ASSISTED LOG TRIAGE · PQC CONCEPTS**

[![CI](https://github.com/piyyy314/ghost-watch-C2-terminal/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/piyyy314/ghost-watch-C2-terminal/actions/workflows/ci.yml)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-3b82f6.svg?style=for-the-badge)](LICENSE)
[![Node.js 20.19+ / 22.12+](https://img.shields.io/badge/Node.js-20.19%2B%20%2F%2022.12%2B-339933.svg?style=for-the-badge&logo=nodedotjs)](https://nodejs.org/)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg?style=for-the-badge&logo=react)](https://react.dev/)
[![Vite 8](https://img.shields.io/badge/Vite-8-646cff.svg?style=for-the-badge&logo=vite)](https://vite.dev/)
[![TypeScript 7](https://img.shields.io/badge/TypeScript-7-3178c6.svg?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Simulation scope](https://img.shields.io/badge/SatCom%20%2F%20PQC-simulation%20only-lightgrey.svg?style=for-the-badge)](#important-implementation-boundaries)

*A Node/React lab console with server-side host metrics, simulated satellite and threat feeds, and optional Gemini-assisted log summaries.*

**Deployment boundary:** the frontend is static, but host telemetry and Gemini analysis require the separate Node/Express backend. GitHub Pages cannot host that backend, and no GitHub Pages workflow is configured. This is not an operational command-and-control platform, a certified PQC implementation, or a live satellite-control system.

---

## ⚡ Core Operational Capabilities

- 📊 **Host System Health Widget (Recharts 3.x):**
  - When the Node backend runs, CPU, memory, uptime, and filesystem values are sampled from Node OS APIs and streamed over Server-Sent Events (SSE).
  - Multi-core thread breakdown with per-core usage percentages and frequency clock rates.
  - Granular memory allocation (Used/Total GB, Node.js Process RSS, and V8 Heap metrics).
  - Storage partition telemetry (`/` mount point utilization, total capacity, and available buffer).
  - Interactive controls: Pause/Resume telemetry, historical buffer scrub, and raw JSON export.

- 🛡️ **PQC Concept Panel (display-only):**
  - Presents Kyber/ML-KEM, Dilithium/ML-DSA, and SLH-DSA labels as research concepts.
  - The current `Cryptography.tsx` component uses static UI data; it does not implement these algorithms, provide constant-time protection, or establish FIPS validation.

- 🛰️ **SatCom Visualization (simulated):**
  - Satellite positions, Doppler-like shifts, SNR, and BER values are generated in the browser with `Math.random()`; they are not live satellite feeds or antenna measurements.

- 🎯 **Threat/Perimeter Demonstrations:**
  - Geofence and perimeter concepts are UI demonstrations; they do not control real sensors, networks, or field equipment.

- 🧠 **AI-Assisted Log Summaries:**
  - Server-side Google Gemini `gemini-3.8-flash` with fallback to `gemini-3.1-flash-lite` when a valid server-side API key and provider access are available.
  - Without a key, a local rule-based heuristic formatter summarizes supplied logs; it is not an autonomous threat-detection agent.

---

## 📡 Live Telemetry Architecture

When the Node/Express backend is running on a host, the telemetry API reads CPU counters, memory totals, uptime, platform details, and filesystem statistics from Node OS APIs. This is host-level sampling, not an eBPF sensor or kernel security monitor. CPU and disk fallback values are synthetic when CPU deltas are zero/unavailable or filesystem statistics cannot be read; treat those fallback values as simulated.

```
┌────────────────────────────────────────────────────────┐
│                   Host Linux / Kernel                  │
│       [os.cpus()]  [os.totalmem()]  [fs.statfs('/')]   │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│               Node.js C2 Express Engine                │
│    - Rolling 40-sample in-memory ring buffer           │
│    - Real-time CPU delta computation (user/sys/idle)   │
│    - Memory & Process RSS measurement                  │
│    - Disk partition capacity & free space calculation  │
└─────────────┬────────────────────────────┬─────────────┘
              │ SSE Stream (1000ms)        │ REST Fallback
              ▼                            ▼
┌────────────────────────────────────────────────────────┐
│            Ghost-Watch React 19 Frontend               │
│  - EventSource hook with automatic reconnect           │
│  - Recharts AreaChart & ResponsiveContainer            │
│  - Monospace HUD with zero-latency visual feedback     │
└────────────────────────────────────────────────────────┘
```

---

## 🔌 API Endpoints Reference

### 1. `GET /api/system/stream`
- **Protocol:** Server-Sent Events (`text/event-stream`)
- **Interval:** 1000ms
- **Payload Example:**
```json
{
  "timestamp": 1730090000000,
  "timeString": "03:15:22",
  "cpu": {
    "usagePercent": 14,
    "cores": [
      { "core": 0, "model": "AMD EPYC", "speed": 2800, "usagePercent": 18 },
      { "core": 1, "model": "AMD EPYC", "speed": 2800, "usagePercent": 10 }
    ],
    "loadAvg": [0.42, 0.38, 0.25],
    "model": "AMD EPYC 7B13",
    "coreCount": 8
  },
  "memory": {
    "totalBytes": 34359738368,
    "usedBytes": 8589934592,
    "freeBytes": 25769803776,
    "usagePercent": 25.0,
    "totalGB": 32.0,
    "usedGB": 8.0,
    "freeGB": 24.0,
    "processRssMB": 68.4,
    "heapUsedMB": 32.1,
    "heapTotalMB": 48.5
  },
  "disk": {
    "totalBytes": 107374182400,
    "usedBytes": 28991029248,
    "freeBytes": 78383153152,
    "usagePercent": 27.0,
    "totalGB": 100.0,
    "usedGB": 27.0,
    "freeGB": 73.0,
    "mountPoint": "/"
  },
  "system": {
    "platform": "linux",
    "arch": "x64",
    "release": "6.1.0",
    "hostname": "c2-apex-01",
    "uptimeSeconds": 14820,
    "uptimeFormatted": "04:07:00",
    "nodeVersion": "v22.14.0",
    "pid": 4821
  }
}
```

### 2. `GET /api/system/health`
- **Protocol:** HTTP GET (`application/json`)
- Returns the current single-point system snapshot.

### 3. `GET /api/system/history`
- **Protocol:** HTTP GET (`application/json`)
- Returns a bounded in-memory ring buffer of recent snapshots for graph population on page load; it is not durable evidence storage.

### 4. `POST /api/gemini/process-logs`
- **Protocol:** HTTP POST (`application/json`)
- Analyzes security events and signal logs using the configured Gemini model IDs, with a rule-based local summary fallback when provider access is unavailable.

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js:** `>=20.0.0` (LTS recommended)
- **npm:** `>=9.0.0`

### 1. Clone & Install
```bash
git clone https://github.com/piyyy314/ghost-watch-C2-terminal.git
cd ghost-watch-C2-terminal
npm ci
```

### 2. Environment Configuration
Create your `.env` file from `.env.example`:
```bash
cp .env.example .env
```
*(Optional)* Add your Google Gemini API key to the server environment if provider-backed log summarization is desired:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
*Note: If no API key is provided, a local rule-based log-summary fallback runs. This is not an autonomous detection engine and does not validate threat claims.*

### 3. Launch Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build the local application
```bash
npm run build
npm start
```

---

## 🏗️ Repository Architecture

```
ghost-watch-c2/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml                 # GitHub Actions CI matrix (Node 20.x, 22.x)
│   │   └── release.yml            # Automated production release pipeline
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.md          # Bug report template
│   │   ├── feature_request.md     # Feature request template
│   │   └── security_advisory.md   # Cryptographic security advisory template
│   ├── PULL_REQUEST_TEMPLATE.md   # Pull request checklist
│   └── dependabot.yml             # Automated dependency updates
├── src/
│   ├── components/
│   │   ├── SystemHealthWidget.tsx # Live CPU, RAM, Disk Recharts widget
│   │   ├── Overview.tsx           # Host telemetry configuration UI
│   │   ├── Cryptography.tsx       # Display-only PQC concept panel
│   │   ├── Defense.tsx            # Honeypot/canary/tarpit workflow UI
│   │   ├── SatCom.tsx             # Simulated satellite/Doppler visualization
│   │   ├── Geolocation.tsx        # Simulated geo-fence and breach display
│   │   ├── Intelligence.tsx       # Simulated threat feed and log-summary UI
│   │   ├── Sandbox.tsx            # Sandbox workflow visualization (not isolation)
│   │   ├── SecureComm.tsx         # Secure-communication concept panel (not PQC encryption)
│   │   ├── Tactical.tsx           # Simulated surveillance-feed visualization
│   │   └── Logs.tsx               # Immutable C2 audit log stream
│   ├── App.tsx                    # Shell layout, navigation, and sidebar telemetry
│   ├── types.ts                   # TypeScript interfaces & system contracts
│   ├── index.css                  # Tailwind CSS v4 styling & tactical scanlines
│   └── main.tsx                   # React 19 entrypoint
├── server.ts                      # Express server, SSE streaming, Gemini SDK proxy
├── package.json                   # Verified dependencies & build scripts
├── tsconfig.json                  # Strict TypeScript configuration
├── vite.config.ts                 # Vite 8 configuration with React plugin
├── CHANGELOG.md                   # Version history & release notes
├── CODE_OF_CONDUCT.md             # Contributor Covenant v2.1
├── CONTRIBUTING.md                # Development & contribution guidelines
├── LICENSE                        # Apache 2.0 License
├── SECURITY.md                    # Vulnerability reporting & PQC policy
├── CITATION.cff                   # Citation format
└── .editorconfig                  # Code formatting standard
```

---

## 🛡️ Security & Compliance

- **PQC standards references:** FIPS 203/204/205 are referenced as design targets only. This repository does not currently implement or validate ML-KEM, ML-DSA, SLH-DSA, constant-time cryptography, or FIPS compliance.
- **UI scope:** operator-style panels are visualizations and workflow concepts, not proof of field deployment or operational control.
- **Local heuristic fallback:** the log-summary endpoint can produce a rule-based summary without Gemini credentials; this does not establish a complete air-gapped security capability.

---

## 📜 License

Distributed under the **Apache License 2.0**. See [`LICENSE`](./LICENSE) for full details.


### Gemini log-analysis endpoint boundary

The server-side Gemini endpoint is limited in memory to 10 requests per minute per observed remote address and 60 requests per minute globally. Behind a shared reverse proxy, callers may share the observed address and global budget; forwarded client-IP headers are not trusted. Request bodies and log counts are bounded, common credential formats are redacted before prompt construction, and log contents are treated as untrusted data. AI and local fallback summaries are unverified and do not confirm compromise, live sensor coverage, PQC operation, or compliance; no countermeasure is executed by this endpoint.
