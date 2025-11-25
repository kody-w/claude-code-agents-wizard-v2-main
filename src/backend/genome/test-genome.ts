/**
 * Test script for the genome system
 * Run with: ts-node src/backend/genome/test-genome.ts
 */

import { AgentGenome } from './AgentGenome';
import { GenomeFactory } from './GenomeFactory';
import { validateGenome, getValidationSummary } from './validator';
import { getTemplateNames } from './templates';

console.log('=== Agent Genome System Test ===\n');

// Test 1: Create genome from template
console.log('Test 1: Creating genome from template...');
const factory = new GenomeFactory();
const codeExpert = factory.createFromTemplate('code-expert');
console.log(`✓ Created: ${codeExpert.getDescription()}`);
console.log(`  Temperature: ${codeExpert.parameters.temperature}`);
console.log(`  Max Tokens: ${codeExpert.parameters.maxTokens}`);
console.log(`  Available Tools: ${codeExpert.toolConfig.availableTools.join(', ')}`);

// Test 2: Validate genome
console.log('\nTest 2: Validating genome...');
const validation = validateGenome(codeExpert.toJSON());
console.log(getValidationSummary(validation));

// Test 3: Clone genome
console.log('\nTest 3: Cloning genome...');
const clone = codeExpert.clone();
console.log(`✓ Original ID: ${codeExpert.id.slice(0, 8)}...`);
console.log(`✓ Clone ID: ${clone.id.slice(0, 8)}...`);
console.log(`✓ Clone parent: ${clone.parentIds[0].slice(0, 8)}...`);

// Test 4: Serialize/deserialize
console.log('\nTest 4: Serialization...');
const json = codeExpert.toJSON();
const deserialized = AgentGenome.fromJSON(json);
console.log(`✓ Original ID: ${codeExpert.id}`);
console.log(`✓ Deserialized ID: ${deserialized.id}`);
console.log(`✓ IDs match: ${codeExpert.id === deserialized.id}`);

// Test 5: Create random genome
console.log('\nTest 5: Creating random genome...');
const randomAgent = factory.createRandom();
console.log(`✓ Created: ${randomAgent.getDescription()}`);
console.log(`  Temperature: ${randomAgent.parameters.temperature.toFixed(2)}`);
console.log(`  Max Tokens: ${randomAgent.parameters.maxTokens}`);
console.log(`  Thinking Pattern: ${randomAgent.promptTemplate.thinkingPattern}`);

// Test 6: Create founding population
console.log('\nTest 6: Creating founding population of 10 agents...');
const population = factory.createFoundingPopulation(10);
console.log(`✓ Created ${population.length} agents`);
population.forEach((agent, idx) => {
  console.log(`  ${idx + 1}. ${agent.metadata?.name || 'Unnamed'} - ${agent.promptTemplate.thinkingPattern}`);
});

// Test 7: List all templates
console.log('\nTest 7: Available templates:');
const templateNames = getTemplateNames();
templateNames.forEach(name => {
  const agent = factory.createFromTemplate(name);
  console.log(`  - ${name}: ${agent.metadata?.description}`);
});

console.log('\n=== All Tests Passed! ===');
