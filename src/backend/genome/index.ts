/**
 * Agent Genome System - Core module exports
 * Defines the "DNA" of agents including behavior, capabilities, and characteristics
 */

export { AgentGenome } from './AgentGenome';
export { GenomeFactory } from './GenomeFactory';
export {
  validateGenome,
  validatePromptTemplate,
  validateModelParameters,
  validateToolConfig,
  isGenomeValid,
  getValidationSummary,
  type ValidationResult
} from './validator';
export {
  CREATIVE_WRITER_TEMPLATE,
  CODE_EXPERT_TEMPLATE,
  DATA_ANALYST_TEMPLATE,
  PROBLEM_SOLVER_TEMPLATE,
  getAllTemplates,
  getTemplate,
  getTemplateNames,
  type GenomeTemplateName,
  type GenomeTemplate
} from './templates';
