# Agent Civilization System - Architecture

## System Overview

The Agent Civilization System is a self-evolving platform where AI agents compete, evolve, and improve through genetic algorithms. The system treats agent configurations as "DNA" that can be mutated, bred, and selected based on fitness scores from benchmark tasks. Top-performing agents are automatically deployed to production, creating a continuous evolution pipeline.

### Key Capabilities
- Define agents as genomes (prompt templates + parameters + tool configurations)
- Run competitive benchmark tasks to evaluate agent fitness
- Apply evolutionary algorithms (selection, crossover, mutation)
- Real-time visualization of evolution progress
- Automated deployment of champion agents with safety checks
- Historical tracking of generational improvements

---

## Core Concepts

### 1. Agent Genome/DNA Structure

An agent's "genome" is the complete specification that defines its behavior:

```typescript
interface AgentGenome {
  id: string;
  generation: number;
  parentIds: string[];

  // Core behavioral DNA
  promptTemplate: {
    systemPrompt: string;
    userPromptTemplate: string;
    fewShotExamples?: Array<{input: string, output: string}>;
  };

  // Model parameters (genes)
  parameters: {
    model: string;           // e.g., "claude-sonnet-4"
    temperature: number;     // 0.0 - 1.0
    maxTokens: number;
    topP: number;
    topK?: number;
  };

  // Tool preferences
  toolConfig: {
    availableTools: string[];      // Which tools can be used
    toolPreferences: Record<string, number>;  // Preference weights
    toolConstraints?: Record<string, any>;    // Tool-specific configs
  };

  // Metadata
  created: Date;
  fitnessScore?: number;
  deployed: boolean;
  deploymentHistory: string[];
}
```

**Why this structure?**
- **Prompt templates** are the most critical "genes" - small changes can have huge impacts
- **Parameters** control exploration vs exploitation, verbosity, etc.
- **Tool configs** allow evolution of tool usage strategies
- **Genealogy tracking** (parentIds, generation) enables analysis of successful lineages

### 2. Competition and Fitness Scoring

Agents compete on a suite of benchmark tasks:

```typescript
interface BenchmarkTask {
  id: string;
  name: string;
  description: string;
  category: string;  // e.g., "coding", "reasoning", "creative"

  // Task execution
  input: any;
  expectedOutput?: any;
  evaluationFunction: (output: any) => FitnessScore;

  // Constraints
  timeout: number;
  maxRetries: number;
}

interface FitnessScore {
  taskId: string;
  score: number;           // 0-100 normalized score
  metrics: {
    accuracy?: number;
    latency: number;       // milliseconds
    tokenUsage: number;
    costUSD: number;
    successRate: number;
  };
  breakdown?: Record<string, number>;  // Sub-scores
}
```

**Fitness Calculation:**
- Each task yields a score (0-100)
- Aggregate fitness = weighted average across all tasks
- Penalties for high latency, token usage, failures
- Bonus for consistency across multiple runs

### 3. Evolution Mechanics

#### Selection Strategies
- **Tournament Selection**: Random groups compete, winner advances
- **Roulette Wheel**: Probability proportional to fitness
- **Elitism**: Top N% always survive to next generation
- **Diversity Preservation**: Maintain genetic diversity to avoid local optima

#### Crossover (Breeding)
When two parent agents breed:
```typescript
function crossover(parent1: AgentGenome, parent2: AgentGenome): AgentGenome {
  return {
    id: generateId(),
    generation: Math.max(parent1.generation, parent2.generation) + 1,
    parentIds: [parent1.id, parent2.id],

    // Genetic mixing strategies:
    promptTemplate: {
      // Combine prompts with random crossover points
      systemPrompt: mixPrompts(parent1.promptTemplate.systemPrompt,
                               parent2.promptTemplate.systemPrompt),
      // Inherit examples from both parents
      fewShotExamples: [...parent1.fewShotExamples, ...parent2.fewShotExamples]
                        .slice(0, MAX_EXAMPLES)
    },

    // Arithmetic crossover for parameters
    parameters: {
      temperature: (parent1.parameters.temperature + parent2.parameters.temperature) / 2,
      maxTokens: Math.round((parent1.parameters.maxTokens + parent2.parameters.maxTokens) / 2),
      // ... other params
    },

    // Union of tool preferences, averaged weights
    toolConfig: mergeToolConfigs(parent1.toolConfig, parent2.toolConfig)
  };
}
```

#### Mutation
Random modifications to introduce variation:
```typescript
function mutate(agent: AgentGenome, mutationRate: number): AgentGenome {
  const mutated = cloneDeep(agent);

  // Parameter mutations (Gaussian noise)
  if (Math.random() < mutationRate) {
    mutated.parameters.temperature += gaussianNoise(0, 0.1);
    mutated.parameters.temperature = clamp(mutated.parameters.temperature, 0, 1);
  }

  // Prompt mutations (word substitutions, additions, deletions)
  if (Math.random() < mutationRate) {
    mutated.promptTemplate.systemPrompt = mutateText(
      mutated.promptTemplate.systemPrompt,
      ['substitute', 'insert', 'delete']
    );
  }

  // Tool config mutations (add/remove tools, adjust weights)
  if (Math.random() < mutationRate) {
    mutateToolConfig(mutated.toolConfig);
  }

  return mutated;
}
```

### 4. Deployment Pipeline

```
Competition → Fitness Evaluation → Champion Selection → Safety Checks → Production Deployment
```

**Safety Mechanisms:**
1. **Validation Phase**: Run champion on validation tasks (unseen data)
2. **A/B Testing**: Deploy to small % of traffic, compare to current production
3. **Canary Deployment**: Gradual rollout with monitoring
4. **Rollback Triggers**: Automatic rollback if error rate > threshold
5. **Human Approval**: Optional manual gate for critical deployments

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                           │
│  (React Frontend - Real-time Visualization Dashboard)           │
└───────────────────────────┬─────────────────────────────────────┘
                            │ WebSocket + REST API
┌───────────────────────────┴─────────────────────────────────────┐
│                     BACKEND SERVER (Express)                     │
│  ┌─────────────┐  ┌──────────────┐  ┌─────────────────────┐   │
│  │   API       │  │  WebSocket   │  │  Evolution Engine   │   │
│  │  Routes     │  │   Server     │  │   - Selection       │   │
│  └─────────────┘  └──────────────┘  │   - Crossover       │   │
│                                      │   - Mutation        │   │
│                                      └─────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           Competition Orchestrator                        │  │
│  │  - Task Queue Management                                  │  │
│  │  - Parallel Agent Execution                               │  │
│  │  - Fitness Aggregation                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           Deployment Manager                              │  │
│  │  - Safety Validation                                      │  │
│  │  - A/B Testing Controller                                 │  │
│  │  - Rollback Automation                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────┬────────────────────────────────────┬─┘
                          │                                    │
                    ┌─────┴──────┐                    ┌────────┴────────┐
                    │  Database  │                    │  AI Model API   │
                    │  (SQLite/  │                    │  (Anthropic,    │
                    │   Postgres) │                    │   OpenAI, etc.) │
                    └────────────┘                    └─────────────────┘
```

---

## Technology Stack

### Backend: Node.js + Express + TypeScript

**Why?**
- **TypeScript**: Strong typing prevents genome corruption, ensures data integrity
- **Node.js**: Async I/O perfect for parallel agent execution
- **Express**: Lightweight, widely supported, easy to extend
- **Performance**: Can handle hundreds of concurrent agent evaluations

**Alternatives Considered:**
- Python/FastAPI: Slower for I/O-bound parallel execution
- Go: Faster but steeper learning curve, less AI library support
- Java/Spring: Too heavyweight for this use case

### Frontend: React + TypeScript + Visualization Libraries

**Why?**
- **React**: Component-based architecture perfect for complex dashboards
- **TypeScript**: Type safety for complex data structures (genomes, fitness data)
- **D3.js**: Powerful for custom evolution visualizations (genealogy trees, fitness landscapes)
- **Recharts**: Quick, responsive charts for metrics over time
- **React Flow**: For visualizing agent genealogy and breeding paths

**Visualization Needs:**
- Real-time fitness score charts
- Generational progress timelines
- Agent genealogy trees (who bred with whom)
- Parameter distribution heatmaps
- Task performance breakdowns

### Database: SQLite (Dev) / PostgreSQL (Production)

**Why SQLite for Development?**
- Zero configuration
- File-based (easy to backup, share, reset)
- Perfect for <100K records
- Fast for single-user scenarios

**Why PostgreSQL for Production?**
- ACID compliance for deployment safety
- JSON/JSONB support for flexible genome storage
- Full-text search for prompt analysis
- Concurrent access for multi-user scenarios
- Replication and backup tools

**Schema Strategy:**
- Store genomes as JSONB (flexibility for schema evolution)
- Indexed queries on fitness scores, generation numbers
- Separate tables for hot data (current generation) vs cold data (history)

### Real-time Updates: WebSockets (Socket.io)

**Why WebSockets?**
- Competitions can take minutes to hours - users need live updates
- Push fitness scores as they're calculated
- Broadcast evolution events (new generation, champion found, deployment)
- Low latency (<100ms) for real-time feel

**Events:**
- `competition:start` - Competition beginning
- `competition:progress` - Agent completed task (with score)
- `competition:complete` - All agents evaluated
- `generation:new` - New generation created
- `deployment:triggered` - Champion being deployed
- `deployment:complete` - Deployment finished

### Evolution: Custom Algorithms (Not ML Framework)

**Why Custom Implementation?**
- Genetic algorithms are straightforward (selection, crossover, mutation)
- No need for heavyweight ML frameworks (TensorFlow, PyTorch)
- Full control over evolution strategies
- Easier to experiment with novel selection/breeding methods

**What We Need:**
- Simple genetic operators (200 lines of code)
- Random number generation (crypto.randomBytes for reproducibility)
- Statistical utilities (mean, stddev, percentiles)

**Not Using:**
- DEAP (Python genetic algorithm library): We're using Node.js
- TensorFlow: Overkill for discrete genetic algorithms
- Reinforcement Learning: Different paradigm, more complex

---

## Data Flow

### 1. Evolution Cycle
```
[Initial Population]
    → [Competition: Run All Agents on All Tasks]
    → [Fitness Evaluation: Aggregate Scores]
    → [Selection: Choose Parents]
    → [Breeding: Crossover + Mutation]
    → [New Generation]
    → [Repeat]
```

### 2. Competition Execution
```
Competition Starts
    → Create Task Queue
    → For Each Agent:
        → For Each Task:
            → Execute Agent with Task Input
            → Collect Output + Metrics (latency, tokens)
            → Evaluate Fitness
        → Aggregate Task Scores → Agent Fitness Score
    → Rank Agents by Fitness
    → Broadcast Results via WebSocket
```

### 3. Deployment Flow
```
Champion Selected (Highest Fitness)
    → Safety Validation:
        ├→ Run on Validation Task Suite
        ├→ Check Error Rates
        ├→ Compare to Current Production Baseline
        └→ Human Approval (if configured)
    → If Passed:
        ├→ Store Deployment Record
        ├→ Update Production Agent Config
        ├→ Start Monitoring
        └→ Notify Users
    → If Failed:
        └→ Log Failure Reason, Continue Evolution
```

---

## Safety Mechanisms

### 1. Pre-Deployment Validation
- **Validation Set**: Separate tasks never seen during training
- **Minimum Fitness Threshold**: Champion must exceed baseline
- **Consistency Check**: Must perform well across multiple runs (low variance)

### 2. Production Safeguards
- **Shadow Mode**: Run new agent alongside current production, compare outputs
- **Gradual Rollout**: 5% → 25% → 50% → 100% of traffic
- **Anomaly Detection**: Monitor error rates, latency, user feedback
- **Circuit Breaker**: Auto-disable if error rate > 5% or latency > 2x baseline

### 3. Rollback Automation
```typescript
if (deployedAgent.errorRate > THRESHOLD ||
    deployedAgent.latencyP95 > BASELINE * 2) {
  rollbackToPreviousAgent();
  notifyAdmins();
  pauseEvolution();  // Investigate before continuing
}
```

### 4. Human Oversight
- **Approval Queue**: High-stakes deployments require human review
- **Audit Log**: Every deployment, rollback, and evolution step logged
- **Emergency Stop**: Kill switch to halt all evolution and deployments

---

## Scalability Considerations

### Current Design (MVP)
- Single server
- SQLite database
- Sequential competition execution
- 10-50 agents per generation
- 5-10 benchmark tasks

### Scaling to 1000s of Agents
**Horizontal Scaling:**
- **Competition Workers**: Distribute agent evaluations across worker nodes
- **Task Queue**: Redis or RabbitMQ for distributed task queue
- **Database**: PostgreSQL with read replicas
- **Load Balancer**: Nginx for API and WebSocket connections

**Optimizations:**
- **Caching**: Redis for frequently accessed genomes and fitness scores
- **Batch Evaluation**: Run multiple agents in parallel (pool of Claude API keys)
- **Incremental Evaluation**: Only re-run tasks that changed between generations
- **Elitism**: Keep top 10% unchanged (skip re-evaluation)

### Data Growth Management
- **Archive Old Generations**: Move generations older than N to cold storage
- **Prune Underperformers**: Delete agents below fitness threshold after M generations
- **Compress Prompts**: Store only diffs from base template for similar agents

---

## Development Roadmap

### Phase 1: Foundation (Week 1)
- Project setup, database schema, basic models
- Core data structures (AgentGenome, FitnessScore, etc.)

### Phase 2: Evolution Engine (Week 2)
- Selection algorithms
- Crossover and mutation operators
- Benchmark task framework

### Phase 3: Competition System (Week 3)
- Task execution engine
- Fitness evaluation
- Parallel agent execution

### Phase 4: Backend API (Week 4)
- REST endpoints for CRUD operations
- WebSocket server for real-time updates
- Database integration

### Phase 5: Frontend (Week 5-6)
- React app structure
- Real-time dashboards
- Visualization components

### Phase 6: Deployment Pipeline (Week 7)
- Safety validation
- A/B testing framework
- Rollback automation

### Phase 7: Testing & Launch (Week 8)
- End-to-end tests
- Performance optimization
- Documentation and launch

---

## Future Enhancements

1. **Multi-Objective Optimization**: Optimize for multiple goals (accuracy + speed + cost)
2. **Co-Evolution**: Multiple populations evolving different skills, then combined
3. **Meta-Learning**: Evolve the evolution strategy itself (mutation rates, selection pressure)
4. **Transfer Learning**: Apply successful genomes to new task domains
5. **Adversarial Testing**: Agents compete against each other (red team vs blue team)
6. **Human-in-the-Loop Evolution**: Users vote on agent outputs, influence fitness
7. **Federated Evolution**: Multiple organizations evolve agents, share top performers
8. **Interpretability Tools**: Analyze which genes correlate with high fitness

---

## Conclusion

This architecture provides a solid foundation for a self-evolving agent system that is:
- **Practical**: Built with proven technologies (Node.js, React, PostgreSQL)
- **Scalable**: Can grow from MVP to production-scale
- **Safe**: Multiple layers of validation and rollback mechanisms
- **Observable**: Real-time visualization of evolution progress
- **Extensible**: Modular design allows adding new features incrementally

The system treats AI agents as living organisms in a digital ecosystem, where competition drives improvement and only the fittest survive to production.
