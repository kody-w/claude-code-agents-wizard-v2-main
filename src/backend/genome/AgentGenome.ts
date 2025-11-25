import { AgentGenome as IAgentGenome, PromptTemplate, ModelParameters, ToolConfig, AgentMetadata } from '../../shared/types';
import { v4 as uuidv4 } from 'uuid';

/**
 * AgentGenome Class - Represents an agent's complete genome/DNA
 * Encapsulates all heritable traits that define agent behavior
 */
export class AgentGenome {
  id: string;
  generation: number;
  parentIds: string[];
  promptTemplate: PromptTemplate;
  parameters: ModelParameters;
  toolConfig: ToolConfig;
  created: Date;
  fitnessScore?: number;
  deployed: boolean;
  deploymentHistory: string[];
  metadata?: AgentMetadata;

  constructor(genome: Partial<IAgentGenome> = {}) {
    this.id = genome.id || uuidv4();
    this.generation = genome.generation ?? 0;
    this.parentIds = genome.parentIds || [];
    this.promptTemplate = genome.promptTemplate || {
      systemPrompt: '',
      userPromptTemplate: '',
      thinkingPattern: 'direct'
    };
    this.parameters = genome.parameters || {
      model: 'claude-sonnet-4-5-20250929',
      temperature: 0.7,
      maxTokens: 2000,
      topP: 1.0
    };
    this.toolConfig = genome.toolConfig || {
      availableTools: [],
      toolPreferences: {},
      maxToolCalls: 10,
      toolTimeout: 30000
    };
    this.created = genome.created || new Date();
    this.fitnessScore = genome.fitnessScore;
    this.deployed = genome.deployed ?? false;
    this.deploymentHistory = genome.deploymentHistory || [];
    this.metadata = genome.metadata;
  }

  /**
   * Create an exact copy of this genome with a new ID
   */
  clone(): AgentGenome {
    const clonedData: Partial<IAgentGenome> = {
      id: uuidv4(),
      generation: this.generation,
      parentIds: [this.id], // The clone's parent is this genome
      promptTemplate: JSON.parse(JSON.stringify(this.promptTemplate)),
      parameters: { ...this.parameters },
      toolConfig: {
        availableTools: [...this.toolConfig.availableTools],
        toolPreferences: { ...this.toolConfig.toolPreferences },
        toolConstraints: this.toolConfig.toolConstraints ? { ...this.toolConfig.toolConstraints } : undefined,
        maxToolCalls: this.toolConfig.maxToolCalls,
        toolTimeout: this.toolConfig.toolTimeout
      },
      created: new Date(),
      fitnessScore: undefined, // Clone starts without fitness
      deployed: false,
      deploymentHistory: [],
      metadata: this.metadata ? { ...this.metadata } : undefined
    };

    return new AgentGenome(clonedData);
  }

  /**
   * Serialize genome to JSON for storage
   */
  toJSON(): IAgentGenome {
    return {
      id: this.id,
      generation: this.generation,
      parentIds: this.parentIds,
      promptTemplate: this.promptTemplate,
      parameters: this.parameters,
      toolConfig: this.toolConfig,
      created: this.created,
      fitnessScore: this.fitnessScore,
      deployed: this.deployed,
      deploymentHistory: this.deploymentHistory,
      metadata: this.metadata
    };
  }

  /**
   * Deserialize genome from JSON
   */
  static fromJSON(json: IAgentGenome): AgentGenome {
    return new AgentGenome({
      ...json,
      created: new Date(json.created)
    });
  }

  /**
   * Validate that this genome has valid configuration
   * Returns array of validation errors (empty if valid)
   */
  validate(): string[] {
    const errors: string[] = [];

    // Validate ID
    if (!this.id || this.id.trim() === '') {
      errors.push('Genome ID is required');
    }

    // Validate generation
    if (this.generation < 0) {
      errors.push('Generation must be non-negative');
    }

    // Validate prompt template
    if (!this.promptTemplate.systemPrompt || this.promptTemplate.systemPrompt.trim() === '') {
      errors.push('System prompt is required');
    }

    if (!this.promptTemplate.userPromptTemplate || this.promptTemplate.userPromptTemplate.trim() === '') {
      errors.push('User prompt template is required');
    }

    const validThinkingPatterns = ['direct', 'chain-of-thought', 'step-by-step', 'tree-of-thought'];
    if (this.promptTemplate.thinkingPattern && !validThinkingPatterns.includes(this.promptTemplate.thinkingPattern)) {
      errors.push(`Invalid thinking pattern: ${this.promptTemplate.thinkingPattern}`);
    }

    // Validate model parameters
    if (!this.parameters.model || this.parameters.model.trim() === '') {
      errors.push('Model name is required');
    }

    if (this.parameters.temperature < 0 || this.parameters.temperature > 1) {
      errors.push('Temperature must be between 0 and 1');
    }

    if (this.parameters.maxTokens < 100 || this.parameters.maxTokens > 100000) {
      errors.push('Max tokens must be between 100 and 100000');
    }

    if (this.parameters.topP < 0 || this.parameters.topP > 1) {
      errors.push('TopP must be between 0 and 1');
    }

    if (this.parameters.topK !== undefined && this.parameters.topK < 0) {
      errors.push('TopK must be non-negative');
    }

    if (this.parameters.frequencyPenalty !== undefined) {
      if (this.parameters.frequencyPenalty < -2 || this.parameters.frequencyPenalty > 2) {
        errors.push('Frequency penalty must be between -2 and 2');
      }
    }

    if (this.parameters.presencePenalty !== undefined) {
      if (this.parameters.presencePenalty < -2 || this.parameters.presencePenalty > 2) {
        errors.push('Presence penalty must be between -2 and 2');
      }
    }

    // Validate tool config
    if (!Array.isArray(this.toolConfig.availableTools)) {
      errors.push('Available tools must be an array');
    }

    if (this.toolConfig.maxToolCalls !== undefined && this.toolConfig.maxToolCalls < 0) {
      errors.push('Max tool calls must be non-negative');
    }

    if (this.toolConfig.toolTimeout !== undefined && this.toolConfig.toolTimeout < 0) {
      errors.push('Tool timeout must be non-negative');
    }

    return errors;
  }

  /**
   * Check if this genome is valid
   */
  isValid(): boolean {
    return this.validate().length === 0;
  }

  /**
   * Get a human-readable description of this genome
   */
  getDescription(): string {
    const name = this.metadata?.name || `Agent ${this.id.slice(0, 8)}`;
    const gen = `Generation ${this.generation}`;
    const fitness = this.fitnessScore !== undefined ? ` (Fitness: ${this.fitnessScore.toFixed(2)})` : '';
    const deployed = this.deployed ? ' [DEPLOYED]' : '';

    return `${name} - ${gen}${fitness}${deployed}`;
  }
}
