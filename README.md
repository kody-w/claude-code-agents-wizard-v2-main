# Agent Civilization System

> A self-evolving AI agent platform where agents compete, breed, and evolve to become better through genetic algorithms.

## Overview

The Agent Civilization System treats AI agents as living organisms in a digital ecosystem. Each agent has a "genome" (prompt templates, parameters, tool configurations) that defines its behavior. Agents compete on benchmark tasks, get fitness scores, and the best performers breed to create new generations. Champions are automatically deployed to production with comprehensive safety checks.

Think of it as **natural selection for AI agents** - only the fittest survive and improve over time.

## Key Features

- **Genetic Agent Representation**: Agents are defined by modifiable genomes (prompts + parameters + tools)
- **Competitive Evolution**: Agents compete on benchmark tasks to prove their fitness
- **Breeding & Mutation**: Top performers breed (crossover) and mutate to create new generations
- **Real-time Visualization**: Watch evolution happen live with interactive dashboards
- **Automated Deployment**: Champions automatically deploy to production with safety validation
- **Scalable Architecture**: From SQLite MVP to distributed PostgreSQL production

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Anthropic API key (for Claude agents)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd agent-civilization

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Add your API keys to .env

# Initialize database
npm run db:migrate

# Seed with example agents (optional)
npm run db:seed

# Start development servers
npm run dev
```

The system will start:
- Backend API at `http://localhost:3000`
- Frontend dashboard at `http://localhost:5173`

## Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────────┐
│                    React Frontend Dashboard                      │
│  - Agent genome visualizer                                       │
│  - Real-time competition viewer                                  │
│  - Evolution timeline & genealogy trees                          │
└───────────────────────────┬─────────────────────────────────────┘
                            │ WebSocket + REST
┌───────────────────────────┴─────────────────────────────────────┐
│                     Express Backend Server                        │
│  ┌──────────────┐  ┌───────────────┐  ┌────────────────────┐   │
│  │ API Routes   │  │ WebSocket     │  │ Evolution Engine   │   │
│  │ - Agents     │  │ - Live Events │  │ - Selection        │   │
│  │ - Comps      │  │ - Progress    │  │ - Crossover        │   │
│  │ - Deploy     │  └───────────────┘  │ - Mutation         │   │
│  └──────────────┘                     └────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           Competition Orchestrator                        │  │
│  │  - Task execution                                         │  │
│  │  - Fitness evaluation                                     │  │
│  │  - Parallel agent running                                 │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────┬────────────────────────────────────┬─┘
                          │                                    │
                    ┌─────┴──────┐                    ┌────────┴────────┐
                    │  Database  │                    │  AI Model APIs  │
                    │  SQLite/   │                    │  (Anthropic,    │
                    │  Postgres  │                    │   OpenAI, etc.) │
                    └────────────┘                    └─────────────────┘
```

### Core Concepts

#### Agent Genome

An agent is defined by its genome - the complete specification of its behavior:

```typescript
{
  promptTemplate: {
    systemPrompt: "You are a helpful assistant...",
    userPromptTemplate: "Task: {{input}}",
    fewShotExamples: [...]
  },
  parameters: {
    temperature: 0.7,
    maxTokens: 1000,
    topP: 0.9
  },
  toolConfig: {
    availableTools: ["search", "calculator"],
    toolPreferences: { "search": 0.8 }
  }
}
```

#### Evolution Flow

```
Initial Population (Generation 0)
    ↓
Competition (all agents run all tasks)
    ↓
Fitness Evaluation (score each agent)
    ↓
Selection (choose top performers)
    ↓
Breeding (crossover + mutation)
    ↓
New Generation (Generation 1)
    ↓
Repeat...
```

#### Deployment Pipeline

```
Champion Selected
    ↓
Safety Validation
    ├─ Run on validation tasks
    ├─ Compare to production baseline
    ├─ Check error rates
    └─ Human approval (optional)
    ↓
Gradual Rollout (5% → 25% → 50% → 100%)
    ↓
Monitor Performance
    ├─ Auto-rollback if issues
    └─ Success!
```

## Project Structure

```
agent-civilization/
├── docs/
│   └── architecture.md          # Comprehensive architecture documentation
├── models/
│   └── schema.json             # Data model schemas (Agent, Competition, etc.)
├── src/
│   ├── backend/                # Express server
│   │   ├── server.ts
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── evolution.ts   # Genetic algorithms
│   │   │   ├── competition.ts # Task execution
│   │   │   └── deployment.ts  # Production deployment
│   │   └── db/
│   ├── frontend/               # React app
│   │   ├── components/
│   │   │   ├── AgentVisualizer.tsx
│   │   │   ├── CompetitionDashboard.tsx
│   │   │   └── GenealogyTree.tsx
│   │   └── App.tsx
│   └── shared/                 # Shared types and utilities
│       └── types.ts
├── package.json
└── README.md
```

## Usage

### Creating Initial Population

```typescript
// Define your first agents
const agent1 = {
  promptTemplate: {
    systemPrompt: "You are a coding expert",
    userPromptTemplate: "Solve: {{input}}"
  },
  parameters: {
    temperature: 0.3,
    maxTokens: 2000
  }
};

// POST /api/agents
```

### Running a Competition

```typescript
// POST /api/competitions
{
  generationId: "gen-1",
  tasks: ["task-1", "task-2"],
  participants: ["agent-1", "agent-2", ...]
}

// Watch via WebSocket
socket.on('competition:progress', (data) => {
  console.log(`Agent ${data.agentId} scored ${data.fitness}`);
});
```

### Triggering Evolution

```typescript
// POST /api/generations/evolve
{
  currentGeneration: "gen-1",
  config: {
    selectionStrategy: "tournament",
    elitismRate: 0.1,
    crossoverRate: 0.8,
    mutationRate: 0.1
  }
}
```

### Deploying a Champion

```typescript
// POST /api/deployments
{
  agentId: "agent-42",
  strategy: "canary",
  requireApproval: true
}
```

## Development

### Available Scripts

- `npm run dev` - Start both backend and frontend in dev mode
- `npm run dev:backend` - Start backend only (with auto-reload)
- `npm run dev:frontend` - Start frontend only (Vite)
- `npm run build` - Build for production
- `npm run test` - Run tests
- `npm run lint` - Lint code
- `npm run format` - Format code with Prettier

### Testing

```bash
# Run all tests
npm test

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Database Migrations

```bash
# Run migrations
npm run db:migrate

# Seed with example data
npm run db:seed
```

## Configuration

### Environment Variables

Create a `.env` file:

```env
# API Keys
ANTHROPIC_API_KEY=your_api_key_here
OPENAI_API_KEY=your_openai_key_here

# Database
DATABASE_TYPE=sqlite  # or postgres
DATABASE_PATH=./data/agents.db  # for SQLite
DATABASE_URL=postgresql://...   # for Postgres

# Server
PORT=3000
NODE_ENV=development

# Evolution
DEFAULT_POPULATION_SIZE=20
DEFAULT_MUTATION_RATE=0.1
DEFAULT_ELITISM_RATE=0.1

# Safety
DEPLOYMENT_APPROVAL_REQUIRED=true
MIN_FITNESS_THRESHOLD=70
ERROR_RATE_THRESHOLD=0.05
```

## Safety Features

The system includes multiple safety layers:

1. **Validation Tasks**: Separate task set never seen during evolution
2. **Baseline Comparison**: New agents must beat current production
3. **Gradual Rollout**: Canary deployments (5% → 100% traffic)
4. **Auto-Rollback**: Automatic revert if error rates spike
5. **Human Approval**: Optional manual gate for critical deployments
6. **Circuit Breaker**: Kill switch to halt evolution/deployment

## Roadmap

### Phase 1: Foundation (Current)
- [x] Architecture design
- [x] Data models
- [x] Project structure
- [ ] Core backend implementation
- [ ] Basic frontend dashboard

### Phase 2: Evolution Engine
- [ ] Selection algorithms
- [ ] Crossover operators
- [ ] Mutation mechanics
- [ ] Fitness evaluation

### Phase 3: Competition System
- [ ] Task execution engine
- [ ] Parallel agent running
- [ ] Real-time progress tracking

### Phase 4: Deployment Pipeline
- [ ] Safety validation
- [ ] Canary deployments
- [ ] Monitoring & rollback

### Phase 5: Advanced Features
- [ ] Multi-objective optimization
- [ ] Co-evolution
- [ ] Meta-learning
- [ ] Adversarial testing

## Documentation

- [Architecture Documentation](./docs/architecture.md) - Detailed system design
- [Data Models](./models/schema.json) - Complete schema definitions
- [Orchestration System](./README-ORCHESTRATION.md) - About the development workflow

## Contributing

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Resources

- [Claude Code Documentation](https://docs.claude.com/en/docs/claude-code)
- [Genetic Algorithms Overview](https://en.wikipedia.org/wiki/Genetic_algorithm)
- [Evolutionary Computation](https://www.springer.com/journal/500)

## Support

For questions or issues:
- Open a GitHub issue
- Join our community (link coming soon)
- Check the documentation in `/docs`

---

Built with Claude Code's agent orchestration system. See [README-ORCHESTRATION.md](./README-ORCHESTRATION.md) for details.
