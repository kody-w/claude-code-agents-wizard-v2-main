import { AgentGenome } from './AgentGenome';
import { getTemplate, GenomeTemplateName, getTemplateNames } from './templates';
import { validateGenome } from './validator';
import { PromptTemplate, ModelParameters, ToolConfig } from '../../shared/types';

/**
 * GenomeFactory - Creates new agent genomes
 * Handles random generation, template-based creation, and population initialization
 */
export class GenomeFactory {
  /**
   * Create a random genome with valid values
   * Randomly varies all parameters within acceptable ranges
   */
  createRandom(): AgentGenome {
    const genome = new AgentGenome({
      generation: 0,
      parentIds: [],
      promptTemplate: this.generateRandomPromptTemplate(),
      parameters: this.generateRandomModelParameters(),
      toolConfig: this.generateRandomToolConfig(),
      metadata: {
        name: `Random Agent ${Date.now()}`,
        description: 'Randomly generated agent genome',
        tags: ['random', 'generation-0']
      }
    });

    return genome;
  }

  /**
   * Create a genome from a predefined template
   */
  createFromTemplate(templateName: GenomeTemplateName): AgentGenome {
    const template = getTemplate(templateName);

    const genome = new AgentGenome({
      generation: 0,
      parentIds: [],
      promptTemplate: { ...template.promptTemplate },
      parameters: { ...template.parameters },
      toolConfig: {
        availableTools: [...template.toolConfig.availableTools],
        toolPreferences: { ...template.toolConfig.toolPreferences },
        toolConstraints: template.toolConfig.toolConstraints ? { ...template.toolConfig.toolConstraints } : undefined,
        maxToolCalls: template.toolConfig.maxToolCalls,
        toolTimeout: template.toolConfig.toolTimeout
      },
      metadata: {
        name: template.name,
        description: template.description,
        tags: ['template', templateName, 'generation-0']
      }
    });

    return genome;
  }

  /**
   * Create a founding population of diverse agents
   * Combines template-based and random agents for diversity
   */
  createFoundingPopulation(size: number): AgentGenome[] {
    if (size < 1) {
      throw new Error('Population size must be at least 1');
    }

    const population: AgentGenome[] = [];
    const templateNames = getTemplateNames();

    // First, create one agent from each template
    templateNames.forEach(templateName => {
      if (population.length < size) {
        const agent = this.createFromTemplate(templateName);
        agent.metadata = {
          ...agent.metadata,
          tags: [...(agent.metadata?.tags || []), 'founding-population']
        };
        population.push(agent);
      }
    });

    // Fill remaining slots with variations
    while (population.length < size) {
      // Alternate between template variations and fully random agents
      if (population.length % 2 === 0 && templateNames.length > 0) {
        // Create a variation of a random template
        const randomTemplate = templateNames[Math.floor(Math.random() * templateNames.length)];
        const agent = this.createTemplateVariation(randomTemplate);
        agent.metadata = {
          ...agent.metadata,
          tags: [...(agent.metadata?.tags || []), 'founding-population', 'variation']
        };
        population.push(agent);
      } else {
        // Create a fully random agent
        const agent = this.createRandom();
        agent.metadata = {
          ...agent.metadata,
          tags: [...(agent.metadata?.tags || []), 'founding-population']
        };
        population.push(agent);
      }
    }

    // Validate all genomes
    population.forEach(agent => {
      const validation = validateGenome(agent.toJSON());
      if (!validation.valid) {
        console.warn(`Warning: Generated agent ${agent.id} has validation errors:`, validation.errors);
      }
    });

    return population;
  }

  /**
   * Create a variation of a template with slight randomization
   */
  private createTemplateVariation(templateName: GenomeTemplateName): AgentGenome {
    const baseAgent = this.createFromTemplate(templateName);

    // Apply small random mutations to parameters
    baseAgent.parameters.temperature = this.varyParameter(
      baseAgent.parameters.temperature,
      0.1,
      0.0,
      1.0
    );

    baseAgent.parameters.maxTokens = Math.round(this.varyParameter(
      baseAgent.parameters.maxTokens,
      500,
      100,
      4000
    ));

    baseAgent.parameters.topP = this.varyParameter(
      baseAgent.parameters.topP,
      0.05,
      0.0,
      1.0
    );

    // Vary tool preferences slightly
    if (baseAgent.toolConfig.toolPreferences) {
      Object.keys(baseAgent.toolConfig.toolPreferences).forEach(tool => {
        const currentPref = baseAgent.toolConfig.toolPreferences![tool];
        baseAgent.toolConfig.toolPreferences![tool] = this.varyParameter(
          currentPref,
          0.1,
          0.0,
          1.0
        );
      });
    }

    return baseAgent;
  }

  /**
   * Vary a parameter by a random amount within constraints
   */
  private varyParameter(value: number, maxVariation: number, min: number, max: number): number {
    const variation = (Math.random() - 0.5) * 2 * maxVariation;
    const newValue = value + variation;
    return Math.max(min, Math.min(max, newValue));
  }

  /**
   * Generate a random prompt template
   */
  private generateRandomPromptTemplate(): PromptTemplate {
    const thinkingPatterns: Array<'direct' | 'chain-of-thought' | 'step-by-step' | 'tree-of-thought'> = [
      'direct',
      'chain-of-thought',
      'step-by-step',
      'tree-of-thought'
    ];

    const systemPrompts = [
      'You are a helpful AI assistant focused on providing accurate and useful responses.',
      'You are an analytical AI assistant that approaches problems systematically.',
      'You are a creative AI assistant that thinks outside the box while maintaining clarity.',
      'You are a detail-oriented AI assistant that ensures thoroughness and precision.',
      'You are an adaptive AI assistant that tailors responses to the specific context.'
    ];

    const userPromptTemplates = [
      'Task: {{task}}\n\nPlease complete this task effectively.',
      'Please help with the following:\n{{task}}',
      'Task to complete:\n{{task}}\n\nProvide a clear and thorough response.',
      '{{task}}\n\nApproach this systematically.',
      'Request: {{task}}\n\nRespond with care and attention to detail.'
    ];

    return {
      systemPrompt: systemPrompts[Math.floor(Math.random() * systemPrompts.length)],
      userPromptTemplate: userPromptTemplates[Math.floor(Math.random() * userPromptTemplates.length)],
      thinkingPattern: thinkingPatterns[Math.floor(Math.random() * thinkingPatterns.length)]
    };
  }

  /**
   * Generate random model parameters
   */
  private generateRandomModelParameters(): ModelParameters {
    return {
      model: 'claude-sonnet-4-5-20250929',
      temperature: Math.random() * 0.8 + 0.2, // 0.2 to 1.0
      maxTokens: Math.floor(Math.random() * 3000) + 1000, // 1000 to 4000
      topP: Math.random() * 0.2 + 0.8, // 0.8 to 1.0
      frequencyPenalty: (Math.random() - 0.5) * 0.4, // -0.2 to 0.2
      presencePenalty: (Math.random() - 0.5) * 0.4 // -0.2 to 0.2
    };
  }

  /**
   * Generate random tool configuration
   */
  private generateRandomToolConfig(): ToolConfig {
    const allTools = ['read', 'write', 'edit', 'bash', 'grep', 'glob'];

    // Randomly select 3-6 tools
    const numTools = Math.floor(Math.random() * 4) + 3;
    const shuffled = [...allTools].sort(() => Math.random() - 0.5);
    const selectedTools = shuffled.slice(0, numTools);

    // Generate random preferences for selected tools
    const toolPreferences: Record<string, number> = {};
    selectedTools.forEach(tool => {
      toolPreferences[tool] = Math.random() * 0.5 + 0.5; // 0.5 to 1.0
    });

    return {
      availableTools: selectedTools,
      toolPreferences,
      maxToolCalls: Math.floor(Math.random() * 15) + 10, // 10 to 25
      toolTimeout: Math.floor(Math.random() * 30000) + 30000 // 30s to 60s
    };
  }
}
