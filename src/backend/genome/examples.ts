/**
 * Genome System Usage Examples
 * Demonstrates common patterns and use cases
 */

import { AgentGenome } from './AgentGenome';
import { GenomeFactory } from './GenomeFactory';
import { validateGenome, isGenomeValid } from './validator';
import { getTemplateNames } from './templates';

// ============================================================================
// Example 1: Creating agents from templates
// ============================================================================

export function example1_CreateFromTemplates() {
  console.log('=== Example 1: Create from Templates ===\n');

  const factory = new GenomeFactory();
  const templates = getTemplateNames();

  templates.forEach(templateName => {
    const agent = factory.createFromTemplate(templateName);
    console.log(`${agent.metadata?.name}:`);
    console.log(`  - Temperature: ${agent.parameters.temperature}`);
    console.log(`  - Thinking: ${agent.promptTemplate.thinkingPattern}`);
    console.log(`  - Tools: ${agent.toolConfig.availableTools.length}`);
    console.log();
  });
}

// ============================================================================
// Example 2: Building a founding population
// ============================================================================

export function example2_FoundingPopulation() {
  console.log('=== Example 2: Create Founding Population ===\n');

  const factory = new GenomeFactory();
  const population = factory.createFoundingPopulation(10);

  console.log(`Created ${population.length} agents:`);
  population.forEach((agent, idx) => {
    const valid = isGenomeValid(agent.toJSON());
    console.log(`${idx + 1}. ${agent.getDescription()} - Valid: ${valid}`);
  });
}

// ============================================================================
// Example 3: Cloning and mutation
// ============================================================================

export function example3_CloneAndMutate() {
  console.log('=== Example 3: Clone and Mutate ===\n');

  const factory = new GenomeFactory();
  const original = factory.createFromTemplate('code-expert');

  console.log('Original:');
  console.log(`  ID: ${original.id.slice(0, 8)}`);
  console.log(`  Temperature: ${original.parameters.temperature}`);
  console.log(`  Max Tokens: ${original.parameters.maxTokens}`);

  // Clone the agent
  const clone = original.clone();

  // Apply mutations
  clone.parameters.temperature = Math.min(1.0, clone.parameters.temperature + 0.2);
  clone.parameters.maxTokens = Math.min(4000, clone.parameters.maxTokens + 500);
  clone.generation = original.generation + 1;

  console.log('\nClone (mutated):');
  console.log(`  ID: ${clone.id.slice(0, 8)}`);
  console.log(`  Parent: ${clone.parentIds[0].slice(0, 8)}`);
  console.log(`  Temperature: ${clone.parameters.temperature}`);
  console.log(`  Max Tokens: ${clone.parameters.maxTokens}`);
  console.log(`  Generation: ${clone.generation}`);
}

// ============================================================================
// Example 4: Validation workflow
// ============================================================================

export function example4_ValidationWorkflow() {
  console.log('=== Example 4: Validation Workflow ===\n');

  const factory = new GenomeFactory();

  // Create a valid agent
  const validAgent = factory.createFromTemplate('problem-solver');
  const validation1 = validateGenome(validAgent.toJSON());
  console.log('Valid agent:');
  console.log(`  Valid: ${validation1.valid}`);
  console.log(`  Errors: ${validation1.errors.length}`);
  console.log(`  Warnings: ${validation1.warnings.length}`);

  // Create an invalid agent (by breaking constraints)
  const invalidAgent = factory.createRandom();
  invalidAgent.parameters.temperature = 1.5; // Out of range!
  invalidAgent.parameters.maxTokens = 50; // Too low!

  const validation2 = validateGenome(invalidAgent.toJSON());
  console.log('\nInvalid agent:');
  console.log(`  Valid: ${validation2.valid}`);
  console.log(`  Errors: ${validation2.errors.length}`);
  validation2.errors.forEach(error => console.log(`    - ${error}`));
}

// ============================================================================
// Example 5: Serialization for storage
// ============================================================================

export function example5_Serialization() {
  console.log('=== Example 5: Serialization ===\n');

  const factory = new GenomeFactory();
  const agent = factory.createFromTemplate('creative-writer');

  // Simulate setting fitness after competition
  agent.fitnessScore = 87.5;
  agent.deployed = false;

  // Serialize to JSON
  const json = agent.toJSON();
  console.log('Serialized to JSON:');
  console.log(JSON.stringify(json, null, 2).slice(0, 500) + '...');

  // Deserialize from JSON
  const restored = AgentGenome.fromJSON(json);
  console.log('\nRestored from JSON:');
  console.log(`  ID match: ${agent.id === restored.id}`);
  console.log(`  Fitness match: ${agent.fitnessScore === restored.fitnessScore}`);
  console.log(`  Name: ${restored.metadata?.name}`);
}

// ============================================================================
// Example 6: Simulating evolution
// ============================================================================

export function example6_SimulateEvolution() {
  console.log('=== Example 6: Simulate Evolution ===\n');

  const factory = new GenomeFactory();

  // Generation 0: Founding population
  let generation = 0;
  let population = factory.createFoundingPopulation(6);

  console.log(`Generation ${generation}:`);
  population.forEach(agent => {
    agent.fitnessScore = Math.random() * 100; // Simulate fitness
    console.log(`  ${agent.metadata?.name}: Fitness = ${agent.fitnessScore.toFixed(1)}`);
  });

  // Generation 1: Select best and create offspring
  generation = 1;
  population.sort((a, b) => (b.fitnessScore || 0) - (a.fitnessScore || 0));
  const topPerformers = population.slice(0, 3);

  const offspring = topPerformers.map(parent => {
    const child = parent.clone();
    child.generation = generation;

    // Apply small mutations
    child.parameters.temperature = Math.max(0, Math.min(1,
      child.parameters.temperature + (Math.random() - 0.5) * 0.2
    ));

    return child;
  });

  console.log(`\nGeneration ${generation} (offspring from top 3):`);
  offspring.forEach(agent => {
    console.log(`  Parent: ${agent.parentIds[0].slice(0, 8)}`);
    console.log(`  Temperature: ${agent.parameters.temperature.toFixed(2)}`);
  });
}

// ============================================================================
// Example 7: Custom genome creation
// ============================================================================

export function example7_CustomGenome() {
  console.log('=== Example 7: Custom Genome ===\n');

  // Create a completely custom agent from scratch
  const customAgent = new AgentGenome({
    generation: 0,
    parentIds: [],
    promptTemplate: {
      systemPrompt: 'You are a specialized agent for code review and quality assurance.',
      userPromptTemplate: 'Review the following code:\n\n{{task}}\n\nProvide detailed feedback.',
      thinkingPattern: 'step-by-step',
      fewShotExamples: [
        {
          input: 'function add(a, b) { return a + b; }',
          output: 'This function is well-written with clear parameter names and simple logic.'
        }
      ]
    },
    parameters: {
      model: 'claude-sonnet-4-5-20250929',
      temperature: 0.3,
      maxTokens: 2000,
      topP: 0.9
    },
    toolConfig: {
      availableTools: ['read', 'grep', 'bash'],
      toolPreferences: {
        'read': 1.0,
        'grep': 0.9,
        'bash': 0.5
      },
      maxToolCalls: 10,
      toolTimeout: 30000
    },
    metadata: {
      name: 'Code Reviewer',
      description: 'Specialized in code review and quality assurance',
      tags: ['code-review', 'qa', 'custom']
    }
  });

  console.log('Custom Agent:');
  console.log(`  Name: ${customAgent.metadata?.name}`);
  console.log(`  Description: ${customAgent.metadata?.description}`);
  console.log(`  Valid: ${customAgent.isValid()}`);
  console.log(`  Tools: ${customAgent.toolConfig.availableTools.join(', ')}`);
}

// ============================================================================
// Run all examples
// ============================================================================

if (require.main === module) {
  example1_CreateFromTemplates();
  console.log('\n' + '='.repeat(70) + '\n');

  example2_FoundingPopulation();
  console.log('\n' + '='.repeat(70) + '\n');

  example3_CloneAndMutate();
  console.log('\n' + '='.repeat(70) + '\n');

  example4_ValidationWorkflow();
  console.log('\n' + '='.repeat(70) + '\n');

  example5_Serialization();
  console.log('\n' + '='.repeat(70) + '\n');

  example6_SimulateEvolution();
  console.log('\n' + '='.repeat(70) + '\n');

  example7_CustomGenome();
}
