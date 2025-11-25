# Agent Genome System

The Agent Genome System defines the "DNA" of AI agents - their behaviors, capabilities, and characteristics that can be inherited, mutated, and evolved over generations.

## Overview

This system provides:
- **AgentGenome Class**: Core representation of an agent's genetic makeup
- **GenomeFactory**: Creates new genomes from templates or randomization
- **Genome Templates**: Pre-defined agent archetypes
- **Validation System**: Ensures genomes are well-formed and valid

## Architecture

```
genome/
├── AgentGenome.ts      # Core genome class with CRUD operations
├── GenomeFactory.ts    # Factory for creating new genomes
├── templates.ts        # Pre-defined agent archetypes
├── validator.ts        # Validation logic
├── index.ts           # Module exports
└── test-genome.ts     # Test/example script
```

## Quick Start

### Creating Agents from Templates

```typescript
import { GenomeFactory } from './genome';

const factory = new GenomeFactory();

// Create a code expert
const coder = factory.createFromTemplate('code-expert');

// Create a creative writer
const writer = factory.createFromTemplate('creative-writer');

// Create a data analyst
const analyst = factory.createFromTemplate('data-analyst');

// Create a general problem solver
const solver = factory.createFromTemplate('problem-solver');
```

### Creating Random Agents

```typescript
// Generate a completely random agent
const randomAgent = factory.createRandom();
```

### Creating a Founding Population

```typescript
// Create 20 diverse agents for evolution
const population = factory.createFoundingPopulation(20);
```

## Genome Components

An agent's genome consists of:

### 1. Prompt Template
Defines how the agent communicates and thinks:
- **System Prompt**: Core personality and instructions
- **User Prompt Template**: Format for receiving tasks
- **Thinking Pattern**: `direct`, `chain-of-thought`, `step-by-step`, or `tree-of-thought`
- **Few-Shot Examples**: Optional example inputs/outputs

### 2. Model Parameters
Controls the LLM behavior:
- **Model**: Which Claude model to use
- **Temperature**: 0.0-1.0 (creativity vs consistency)
- **Max Tokens**: Output length limit (100-100000)
- **TopP**: Nucleus sampling parameter
- **Frequency/Presence Penalty**: Optional text variety controls

### 3. Tool Configuration
Defines available capabilities:
- **Available Tools**: List of tools the agent can use
- **Tool Preferences**: 0.0-1.0 weights for each tool
- **Max Tool Calls**: Limit on tool usage per task
- **Tool Timeout**: Time limit for tool execution

### 4. Metadata
Additional information:
- **ID**: Unique identifier
- **Generation**: Which evolutionary generation
- **Parent IDs**: Genetic lineage
- **Fitness Score**: Performance metric
- **Deployment Status**: Production readiness

## Available Templates

### Creative Writer
- **Optimized for**: Storytelling, content creation, creative tasks
- **Temperature**: 0.9 (high creativity)
- **Thinking**: Tree-of-thought
- **Max Tokens**: 4000 (long-form content)

### Code Expert
- **Optimized for**: Programming, debugging, technical tasks
- **Temperature**: 0.3 (high precision)
- **Thinking**: Step-by-step
- **Tools**: Strong preference for code-related tools

### Data Analyst
- **Optimized for**: Data analysis, pattern recognition, statistics
- **Temperature**: 0.4 (analytical precision)
- **Thinking**: Chain-of-thought
- **Tools**: Strong preference for grep, bash

### Problem Solver
- **Optimized for**: General-purpose, diverse tasks
- **Temperature**: 0.6 (balanced)
- **Thinking**: Step-by-step
- **Tools**: Balanced tool preferences

## Operations

### Cloning

```typescript
const agent = factory.createFromTemplate('code-expert');
const clone = agent.clone();

// Clone has:
// - New unique ID
// - Same generation number
// - Parent ID = original agent's ID
// - Copy of all genetic traits
// - Reset fitness score
```

### Validation

```typescript
import { validateGenome, getValidationSummary } from './genome';

const validation = validateGenome(agent.toJSON());

if (validation.valid) {
  console.log('Genome is valid!');
} else {
  console.log('Errors:', validation.errors);
  console.log('Warnings:', validation.warnings);
}

// Or get formatted summary
console.log(getValidationSummary(validation));
```

### Serialization

```typescript
// Convert to JSON for storage
const json = agent.toJSON();

// Save to database, file, etc.
await saveToDatabase(json);

// Restore from JSON
const restored = AgentGenome.fromJSON(json);
```

## Evolution Support

The genome system is designed to support evolutionary algorithms:

### Mutable Parameters
All these can be evolved:
- Temperature, maxTokens, topP, topK
- Frequency/presence penalties
- Tool preferences and limits
- Prompt templates (via crossover/mutation)
- Thinking patterns

### Genetic Lineage
- Generation number tracks evolutionary age
- Parent IDs enable phylogenetic trees
- Fitness scores guide selection

### Validation
- Ensures mutations stay within valid ranges
- Prevents degenerate genomes
- Warns about unusual configurations

## Testing

Run the test suite:
```bash
npm run build:backend
node dist/backend/genome/test-genome.js
```

## Usage in Evolution Pipeline

```typescript
// 1. Initialize population
const population = factory.createFoundingPopulation(50);

// 2. Evaluate fitness (external)
// ... run competitions, assign fitness scores ...

// 3. Select parents based on fitness
const parents = selectTopPerformers(population);

// 4. Create offspring (crossover/mutation)
const offspring = crossover(parents[0], parents[1]);
offspring.mutate(mutationRate);

// 5. Validate new genome
if (validateGenome(offspring.toJSON()).valid) {
  population.push(offspring);
}
```

## Best Practices

1. **Always validate** genomes after creation or mutation
2. **Use templates** as starting points for evolution
3. **Track lineage** for analysis and rollback
4. **Set reasonable limits** on parameters to avoid extremes
5. **Test fitness** before deploying to production

## Future Enhancements

- Schema-based prompt mutations
- Automatic parameter tuning
- Genome compression/encoding
- Cross-template breeding
- Diversity metrics
