import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory / persistent mock waitlist
const DATA_FILE = path.join(__dirname, '..', 'waitlist.json');

const getWaitlist = (): Array<{ email: string; name?: string; plan?: string; date: string }> => {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const data = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading waitlist file', err);
  }
  return [];
};

const saveWaitlist = (list: any[]) => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing waitlist file', err);
  }
};

// Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    service: 'ZENO Neural Core API',
    version: '2.4.0',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    nodeVersion: process.version,
    region: 'us-east-cloud',
    system: {
      memoryUsedMB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      activeWorkers: 16,
      latencyMs: 14
    }
  });
});

// Live Models Telemetry
app.get('/api/models', (_req: Request, res: Response) => {
  res.json({
    models: [
      { id: 'zeno-ultra-3', name: 'ZENO Ultra 3.0', contextWindow: '2M tokens', speed: '142 t/s', status: 'optimal' },
      { id: 'zeno-code-x', name: 'ZENO CodeX Pro', contextWindow: '1M tokens', speed: '185 t/s', status: 'optimal' },
      { id: 'zeno-vision-hd', name: 'ZENO Vision Multimodal', contextWindow: '512K tokens', speed: '98 t/s', status: 'optimal' },
      { id: 'zeno-agent-mesh', name: 'ZENO Agent Mesh Swarm', contextWindow: '4M tokens', speed: '210 t/s', status: 'active' }
    ]
  });
});

// Real-time AI Generation Simulation
app.post('/api/generate', (req: Request, res: Response) => {
  const { prompt, mode = 'agent' } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  // Generate realistic response based on mode
  let responseData: any = {};

  if (mode === 'agent') {
    responseData = {
      thought: `Deconstructed prompt into 3 parallel execution nodes. Synthesizing cross-domain neural response.`,
      result: `ZENO Neural Swarm orchestrated 4 autonomous agents to process "${prompt}". Architecture evaluated, security benchmarks cleared, and real-time execution completed in 12ms.`,
      tokensUsed: 432,
      latencyMs: 12,
      agentChain: [
        { name: 'Intent Analyzer', duration: '3ms', status: 'success' },
        { name: 'Knowledge Graph Synthesizer', duration: '5ms', status: 'success' },
        { name: 'Validation & Safety Filter', duration: '4ms', status: 'success' }
      ]
    };
  } else if (mode === 'ui') {
    responseData = {
      thought: 'Applying UI-UX Pro Max design tokens: Glassmorphism, Tailwind CSS, Dark Mode OLED, 60fps micro-interactions.',
      result: `<div className="p-6 rounded-2xl bg-white/[0.04] backdrop-blur-xl border border-white/10 shadow-2xl">\n  <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">ZENO UI Engine</h3>\n  <p className="mt-2 text-slate-300">Generated high-fidelity responsive interface conforming to 4.5:1 WCAG contrast standards.</p>\n</div>`,
      tokensUsed: 620,
      latencyMs: 18,
      specs: {
        style: 'Glassmorphism + Flat Design',
        primaryColor: '#6366F1',
        font: 'Plus Jakarta Sans',
        wcagContrast: '7.4:1 (AAA Pass)'
      }
    };
  } else {
    responseData = {
      thought: 'Compiling typed TypeScript microservice with async pipeline and auto-failover.',
      result: `export async function executeNeuralPipeline(payload: TaskPayload): Promise<ExecutionResult> {\n  const swarm = new ZenoSwarm({ concurrency: 8, maxRetries: 3 });\n  const stream = await swarm.dispatch(payload);\n  return await stream.synthesize();\n}`,
      tokensUsed: 310,
      latencyMs: 9,
      runtime: 'Node.js / Bun V8 Engine'
    };
  }

  res.json({
    success: true,
    mode,
    prompt,
    timestamp: new Date().toISOString(),
    ...responseData
  });
});

// Waitlist / Lead Signup
app.post('/api/waitlist', (req: Request, res: Response) => {
  const { email, name, plan = 'Pro' } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }

  const waitlist = getWaitlist();
  const existing = waitlist.find((entry) => entry.email.toLowerCase() === email.toLowerCase());

  if (existing) {
    return res.json({
      success: true,
      message: 'You are already registered on the VIP access list!',
      position: waitlist.findIndex((e) => e.email.toLowerCase() === email.toLowerCase()) + 1
    });
  }

  const newEntry = {
    email,
    name: name || 'Builder',
    plan,
    date: new Date().toISOString()
  };

  waitlist.push(newEntry);
  saveWaitlist(waitlist);

  res.json({
    success: true,
    message: 'Welcome to the ZENO Frontier! Your VIP early access key is reserved.',
    position: waitlist.length + 1042 // baseline offset for realistic social proof
  });
});

app.listen(PORT, () => {
  console.log(`[ZENO API] Core server operational on http://localhost:${PORT}`);
});