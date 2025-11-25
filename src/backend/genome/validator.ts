import { AgentGenome as IAgentGenome, PromptTemplate, ModelParameters, ToolConfig } from '../../shared/types';

/**
 * Genome Validator
 * Validates that genome parameters are within acceptable ranges
 */

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate a complete genome
 */
export function validateGenome(genome: IAgentGenome): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Validate basic fields
  if (!genome.id || genome.id.trim() === '') {
    errors.push('Genome ID is required');
  }

  if (genome.generation < 0) {
    errors.push('Generation must be non-negative');
  }

  if (!Array.isArray(genome.parentIds)) {
    errors.push('Parent IDs must be an array');
  }

  // Validate prompt template
  const promptErrors = validatePromptTemplate(genome.promptTemplate);
  errors.push(...promptErrors);

  // Validate model parameters
  const paramErrors = validateModelParameters(genome.parameters);
  errors.push(...paramErrors);

  // Validate tool config
  const toolErrors = validateToolConfig(genome.toolConfig);
  errors.push(...toolErrors);

  // Validate deployment history
  if (!Array.isArray(genome.deploymentHistory)) {
    errors.push('Deployment history must be an array');
  }

  // Warnings for edge cases
  if (genome.generation > 0 && genome.parentIds.length === 0) {
    warnings.push('Non-zero generation has no parents (expected for manually created agents)');
  }

  if (genome.fitnessScore !== undefined && (genome.fitnessScore < 0 || genome.fitnessScore > 100)) {
    warnings.push('Fitness score is outside typical 0-100 range');
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Validate prompt template
 */
export function validatePromptTemplate(template: PromptTemplate): string[] {
  const errors: string[] = [];

  if (!template) {
    errors.push('Prompt template is required');
    return errors;
  }

  if (!template.systemPrompt || template.systemPrompt.trim() === '') {
    errors.push('System prompt is required');
  } else if (template.systemPrompt.length > 10000) {
    errors.push('System prompt exceeds maximum length of 10000 characters');
  }

  if (!template.userPromptTemplate || template.userPromptTemplate.trim() === '') {
    errors.push('User prompt template is required');
  } else if (template.userPromptTemplate.length > 5000) {
    errors.push('User prompt template exceeds maximum length of 5000 characters');
  }

  const validThinkingPatterns = ['direct', 'chain-of-thought', 'step-by-step', 'tree-of-thought'];
  if (template.thinkingPattern && !validThinkingPatterns.includes(template.thinkingPattern)) {
    errors.push(`Invalid thinking pattern: ${template.thinkingPattern}. Must be one of: ${validThinkingPatterns.join(', ')}`);
  }

  if (template.fewShotExamples) {
    if (!Array.isArray(template.fewShotExamples)) {
      errors.push('Few-shot examples must be an array');
    } else {
      template.fewShotExamples.forEach((example, index) => {
        if (!example.input || !example.output) {
          errors.push(`Few-shot example ${index} must have both input and output`);
        }
      });
    }
  }

  return errors;
}

/**
 * Validate model parameters
 */
export function validateModelParameters(params: ModelParameters): string[] {
  const errors: string[] = [];

  if (!params) {
    errors.push('Model parameters are required');
    return errors;
  }

  if (!params.model || params.model.trim() === '') {
    errors.push('Model name is required');
  }

  if (params.temperature < 0 || params.temperature > 1) {
    errors.push(`Temperature must be between 0 and 1 (got ${params.temperature})`);
  }

  if (params.maxTokens < 100) {
    errors.push(`Max tokens must be at least 100 (got ${params.maxTokens})`);
  }

  if (params.maxTokens > 100000) {
    errors.push(`Max tokens must not exceed 100000 (got ${params.maxTokens})`);
  }

  if (params.topP < 0 || params.topP > 1) {
    errors.push(`TopP must be between 0 and 1 (got ${params.topP})`);
  }

  if (params.topK !== undefined) {
    if (params.topK < 0) {
      errors.push(`TopK must be non-negative (got ${params.topK})`);
    }
    if (params.topK > 1000) {
      errors.push(`TopK is unusually high (got ${params.topK}), consider values under 1000`);
    }
  }

  if (params.frequencyPenalty !== undefined) {
    if (params.frequencyPenalty < -2 || params.frequencyPenalty > 2) {
      errors.push(`Frequency penalty must be between -2 and 2 (got ${params.frequencyPenalty})`);
    }
  }

  if (params.presencePenalty !== undefined) {
    if (params.presencePenalty < -2 || params.presencePenalty > 2) {
      errors.push(`Presence penalty must be between -2 and 2 (got ${params.presencePenalty})`);
    }
  }

  return errors;
}

/**
 * Validate tool configuration
 */
export function validateToolConfig(config: ToolConfig): string[] {
  const errors: string[] = [];

  if (!config) {
    errors.push('Tool config is required');
    return errors;
  }

  if (!Array.isArray(config.availableTools)) {
    errors.push('Available tools must be an array');
  } else if (config.availableTools.length === 0) {
    errors.push('At least one tool must be available');
  }

  if (config.toolPreferences) {
    if (typeof config.toolPreferences !== 'object') {
      errors.push('Tool preferences must be an object');
    } else {
      Object.entries(config.toolPreferences).forEach(([tool, preference]) => {
        if (typeof preference !== 'number') {
          errors.push(`Tool preference for '${tool}' must be a number`);
        } else if (preference < 0 || preference > 1) {
          errors.push(`Tool preference for '${tool}' must be between 0 and 1 (got ${preference})`);
        }
      });
    }
  }

  if (config.maxToolCalls !== undefined) {
    if (config.maxToolCalls < 0) {
      errors.push(`Max tool calls must be non-negative (got ${config.maxToolCalls})`);
    }
    if (config.maxToolCalls > 100) {
      errors.push(`Max tool calls is unusually high (got ${config.maxToolCalls}), consider values under 100`);
    }
  }

  if (config.toolTimeout !== undefined) {
    if (config.toolTimeout < 0) {
      errors.push(`Tool timeout must be non-negative (got ${config.toolTimeout})`);
    }
    if (config.toolTimeout > 300000) {
      errors.push(`Tool timeout is unusually high (got ${config.toolTimeout}ms), consider values under 5 minutes`);
    }
  }

  return errors;
}

/**
 * Check if a genome is valid (no errors)
 */
export function isGenomeValid(genome: IAgentGenome): boolean {
  return validateGenome(genome).valid;
}

/**
 * Get validation summary as a formatted string
 */
export function getValidationSummary(result: ValidationResult): string {
  const lines: string[] = [];

  if (result.valid) {
    lines.push('✓ Genome is valid');
  } else {
    lines.push('✗ Genome validation failed');
  }

  if (result.errors.length > 0) {
    lines.push('\nErrors:');
    result.errors.forEach(error => lines.push(`  - ${error}`));
  }

  if (result.warnings.length > 0) {
    lines.push('\nWarnings:');
    result.warnings.forEach(warning => lines.push(`  - ${warning}`));
  }

  return lines.join('\n');
}
