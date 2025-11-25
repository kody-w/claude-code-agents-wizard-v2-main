/**
 * Shared TypeScript type definitions for the Agent Civilization System
 * These types are used by both frontend and backend
 */

// ============================================================================
// Agent Genome Types
// ============================================================================

export interface PromptTemplate {
  systemPrompt: string;
  userPromptTemplate: string;
  fewShotExamples?: FewShotExample[];
  thinkingPattern?: 'direct' | 'chain-of-thought' | 'step-by-step' | 'tree-of-thought';
}

export interface FewShotExample {
  input: string;
  output: string;
}

export interface ModelParameters {
  model: string;
  temperature: number;
  maxTokens: number;
  topP: number;
  topK?: number;
  frequencyPenalty?: number;
  presencePenalty?: number;
}

export interface ToolConfig {
  availableTools: string[];
  toolPreferences?: Record<string, number>;
  toolConstraints?: Record<string, any>;
  maxToolCalls?: number;
  toolTimeout?: number;
}

export interface AgentMetadata {
  name?: string;
  description?: string;
  tags?: string[];
  notes?: string;
}

export interface AgentGenome {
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
}

// ============================================================================
// Fitness and Metrics Types
// ============================================================================

export interface PerformanceMetrics {
  accuracy?: number;
  latency: number;
  tokenUsage: {
    input: number;
    output: number;
    total: number;
  };
  costUSD: number;
  successRate: number;
  errorRate: number;
  toolCallsUsed: number;
  completionRate: number;
}

export interface RunMetadata {
  retries: number;
  errors: string[];
  warnings: string[];
}

export interface FitnessMetrics {
  id: string;
  agentId: string;
  taskId: string;
  competitionId?: string;
  score: number; // 0-100
  metrics: PerformanceMetrics;
  breakdown?: Record<string, number>;
  output?: string;
  expectedOutput?: string;
  timestamp: Date;
  runMetadata?: RunMetadata;
}

// ============================================================================
// Competition Types
// ============================================================================

export interface CompetitionConfig {
  parallelism?: number;
  timeout?: number;
  retryFailedTasks?: boolean;
}

export interface AgentRanking {
  rank: number;
  agentId: string;
  aggregateFitness: number;
}

export type CompetitionStatus = 'pending' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface Competition {
  id: string;
  generationId: string;
  name?: string;
  participants: string[];
  tasks: string[];
  results: string[]; // FitnessMetrics IDs
  rankings?: AgentRanking[];
  status: CompetitionStatus;
  started: Date;
  completed?: Date;
  config?: CompetitionConfig;
}

// ============================================================================
// Generation Types
// ============================================================================

export interface GenerationStatistics {
  populationSize: number;
  avgFitness: number;
  maxFitness: number;
  minFitness: number;
  stdDevFitness: number;
  diversityScore?: number;
}

export interface BestPerformer {
  agentId: string;
  fitness: number;
  rank: number;
}

export type SelectionStrategy = 'tournament' | 'roulette' | 'rank' | 'elitism';

export interface EvolutionConfig {
  selectionStrategy?: SelectionStrategy;
  tournamentSize?: number;
  elitismRate?: number;
  crossoverRate?: number;
  mutationRate?: number;
}

export interface Generation {
  id: string;
  number: number;
  agents: string[];
  competitionId?: string;
  statistics?: GenerationStatistics;
  bestPerformers?: BestPerformer[];
  champion?: string;
  created: Date;
  evolutionConfig?: EvolutionConfig;
}

// ============================================================================
// Deployment Types
// ============================================================================

export interface BaselineComparison {
  improvementPercent: number;
  meetsThreshold: boolean;
}

export interface ErrorRateCheck {
  errorRate: number;
  acceptable: boolean;
}

export interface ConsistencyCheck {
  variance: number;
  acceptable: boolean;
}

export interface HumanApproval {
  required: boolean;
  approved?: boolean;
  approvedBy?: string;
  approvedAt?: Date;
}

export interface SafetyChecks {
  passed: boolean;
  validationFitness?: number;
  baselineComparison?: BaselineComparison;
  errorRateCheck?: ErrorRateCheck;
  consistencyCheck?: ConsistencyCheck;
  humanApproval?: HumanApproval;
}

export type RolloutType = 'immediate' | 'canary' | 'blue-green' | 'shadow';

export interface RolloutStage {
  trafficPercent: number;
  duration: number; // minutes
  completed: boolean;
}

export interface RolloutStrategy {
  type: RolloutType;
  stages?: RolloutStage[];
}

export interface MetricSnapshot {
  timestamp: Date;
  errorRate: number;
  latencyP50: number;
  latencyP95: number;
  latencyP99: number;
  throughput: number;
}

export type AlertType = 'error_rate' | 'latency' | 'throughput' | 'custom';
export type AlertSeverity = 'info' | 'warning' | 'critical';

export interface Alert {
  timestamp: Date;
  type: AlertType;
  message: string;
  severity: AlertSeverity;
}

export interface MonitoringData {
  metricsCollected: MetricSnapshot[];
  alertsTriggered: Alert[];
}

export interface RollbackInfo {
  triggered: boolean;
  reason?: string;
  timestamp?: Date;
  automatic: boolean;
}

export type DeploymentStatus =
  | 'pending'
  | 'validating'
  | 'deploying'
  | 'deployed'
  | 'failed'
  | 'rolled_back';

export interface DeploymentRecord {
  id: string;
  agentId: string;
  previousAgentId?: string;
  timestamp: Date;
  status: DeploymentStatus;
  safetyChecks: SafetyChecks;
  rolloutStrategy?: RolloutStrategy;
  monitoring?: MonitoringData;
  rollback?: RollbackInfo;
  notes?: string;
}

// ============================================================================
// Benchmark Task Types
// ============================================================================

export type TaskCategory = 'coding' | 'reasoning' | 'creative' | 'math' | 'language' | 'multi-modal' | 'tool-use';
export type TaskDifficulty = 'easy' | 'medium' | 'hard' | 'expert';
export type EvaluationType = 'exact_match' | 'fuzzy_match' | 'llm_judge' | 'custom_function' | 'unit_test';

export interface EvaluationCriteria {
  type: EvaluationType;
  config?: Record<string, any>;
  weights?: Record<string, number>;
}

export interface TaskConstraints {
  timeout?: number;
  maxRetries?: number;
  maxTokens?: number;
}

export interface BenchmarkTask {
  id: string;
  name: string;
  description?: string;
  category: TaskCategory;
  input: any;
  expectedOutput?: any;
  evaluationCriteria: EvaluationCriteria;
  constraints?: TaskConstraints;
  difficulty?: TaskDifficulty;
  weight?: number;
  tags?: string[];
  active: boolean;
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasNext: boolean;
}

// ============================================================================
// WebSocket Event Types
// ============================================================================

export type WebSocketEventType =
  | 'competition:start'
  | 'competition:progress'
  | 'competition:complete'
  | 'generation:new'
  | 'deployment:triggered'
  | 'deployment:complete'
  | 'agent:created'
  | 'agent:updated';

export interface WebSocketEvent<T = any> {
  type: WebSocketEventType;
  data: T;
  timestamp: Date;
}

export interface CompetitionProgressEvent {
  competitionId: string;
  agentId: string;
  taskId: string;
  score: number;
  completed: number;
  total: number;
}

export interface GenerationEvent {
  generationId: string;
  number: number;
  populationSize: number;
  champion?: string;
}

export interface DeploymentEvent {
  deploymentId: string;
  agentId: string;
  status: DeploymentStatus;
  message?: string;
}
