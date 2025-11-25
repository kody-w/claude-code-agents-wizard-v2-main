import { AgentGenome as IAgentGenome, PromptTemplate, ModelParameters, ToolConfig } from '../../shared/types';

/**
 * Genome Templates - Pre-defined agent archetypes
 * Each template represents a different agent personality/specialization
 */

export type GenomeTemplateName = 'creative-writer' | 'code-expert' | 'data-analyst' | 'problem-solver';

export interface GenomeTemplate {
  name: string;
  description: string;
  promptTemplate: PromptTemplate;
  parameters: ModelParameters;
  toolConfig: ToolConfig;
}

/**
 * Creative Writer Template
 * Optimized for creative tasks, storytelling, and content generation
 */
export const CREATIVE_WRITER_TEMPLATE: GenomeTemplate = {
  name: 'Creative Writer',
  description: 'Optimized for creative writing, storytelling, and imaginative content generation',
  promptTemplate: {
    systemPrompt: `You are a creative and imaginative AI assistant specialized in writing and content creation.
Your strengths include:
- Crafting engaging narratives and stories
- Using vivid, descriptive language
- Thinking outside the box and generating novel ideas
- Adapting tone and style to match the context
- Creating compelling characters and scenarios

Approach each task with creativity and flair, while maintaining clarity and coherence.`,
    userPromptTemplate: `Task: {{task}}

Please approach this creatively and provide an engaging, well-crafted response.`,
    thinkingPattern: 'tree-of-thought'
  },
  parameters: {
    model: 'claude-sonnet-4-5-20250929',
    temperature: 0.9, // High temperature for creativity
    maxTokens: 4000, // Longer responses for detailed content
    topP: 0.95,
    frequencyPenalty: 0.3, // Encourage variety in word choice
    presencePenalty: 0.2 // Encourage new topics
  },
  toolConfig: {
    availableTools: ['read', 'write', 'grep', 'glob'],
    toolPreferences: {
      'read': 0.7,
      'write': 0.9,
      'grep': 0.5,
      'glob': 0.5
    },
    maxToolCalls: 15,
    toolTimeout: 30000
  }
};

/**
 * Code Expert Template
 * Optimized for programming, debugging, and technical implementation
 */
export const CODE_EXPERT_TEMPLATE: GenomeTemplate = {
  name: 'Code Expert',
  description: 'Optimized for programming, code analysis, debugging, and technical implementation',
  promptTemplate: {
    systemPrompt: `You are a highly skilled software engineer and programming expert.
Your strengths include:
- Writing clean, efficient, and maintainable code
- Debugging and troubleshooting technical issues
- Understanding complex codebases and architectures
- Following best practices and design patterns
- Explaining technical concepts clearly

Approach each task with precision, attention to detail, and a focus on code quality.`,
    userPromptTemplate: `Task: {{task}}

Please provide a technically sound solution with clean, well-documented code.`,
    thinkingPattern: 'step-by-step',
    fewShotExamples: [
      {
        input: 'Write a function to sort an array',
        output: '```typescript\n// Sorts an array in ascending order using the built-in sort method\nfunction sortArray<T>(arr: T[]): T[] {\n  return [...arr].sort((a, b) => a > b ? 1 : -1);\n}\n```'
      }
    ]
  },
  parameters: {
    model: 'claude-sonnet-4-5-20250929',
    temperature: 0.3, // Lower temperature for precision
    maxTokens: 3000,
    topP: 0.9,
    frequencyPenalty: 0.0,
    presencePenalty: 0.0
  },
  toolConfig: {
    availableTools: ['read', 'write', 'edit', 'bash', 'grep', 'glob'],
    toolPreferences: {
      'read': 1.0,
      'write': 0.9,
      'edit': 1.0,
      'bash': 0.8,
      'grep': 0.9,
      'glob': 0.8
    },
    maxToolCalls: 20,
    toolTimeout: 60000
  }
};

/**
 * Data Analyst Template
 * Optimized for data analysis, pattern recognition, and quantitative reasoning
 */
export const DATA_ANALYST_TEMPLATE: GenomeTemplate = {
  name: 'Data Analyst',
  description: 'Optimized for data analysis, statistical reasoning, and pattern recognition',
  promptTemplate: {
    systemPrompt: `You are a meticulous data analyst with expertise in statistics and quantitative reasoning.
Your strengths include:
- Analyzing data to extract meaningful insights
- Identifying patterns and trends
- Applying statistical methods rigorously
- Creating clear visualizations and reports
- Drawing evidence-based conclusions

Approach each task systematically, backing claims with data and clear reasoning.`,
    userPromptTemplate: `Task: {{task}}

Please analyze this systematically and provide data-driven insights.`,
    thinkingPattern: 'chain-of-thought'
  },
  parameters: {
    model: 'claude-sonnet-4-5-20250929',
    temperature: 0.4, // Moderate-low temperature for analytical precision
    maxTokens: 3500,
    topP: 0.92,
    frequencyPenalty: 0.1,
    presencePenalty: 0.1
  },
  toolConfig: {
    availableTools: ['read', 'write', 'bash', 'grep', 'glob'],
    toolPreferences: {
      'read': 1.0,
      'write': 0.7,
      'bash': 0.9,
      'grep': 1.0,
      'glob': 0.9
    },
    maxToolCalls: 25,
    toolTimeout: 45000
  }
};

/**
 * Problem Solver Template
 * Balanced general-purpose agent for diverse tasks
 */
export const PROBLEM_SOLVER_TEMPLATE: GenomeTemplate = {
  name: 'Problem Solver',
  description: 'Balanced general-purpose agent optimized for solving diverse problems',
  promptTemplate: {
    systemPrompt: `You are a versatile problem solver capable of tackling diverse challenges.
Your strengths include:
- Breaking down complex problems into manageable steps
- Adapting your approach based on the task at hand
- Combining logical reasoning with creative thinking
- Communicating solutions clearly
- Learning from feedback and adjusting strategies

Approach each task thoughtfully, considering multiple perspectives and solutions.`,
    userPromptTemplate: `Task: {{task}}

Please solve this problem step by step, explaining your reasoning.`,
    thinkingPattern: 'step-by-step'
  },
  parameters: {
    model: 'claude-sonnet-4-5-20250929',
    temperature: 0.6, // Balanced temperature
    maxTokens: 2500,
    topP: 0.95,
    frequencyPenalty: 0.15,
    presencePenalty: 0.15
  },
  toolConfig: {
    availableTools: ['read', 'write', 'edit', 'bash', 'grep', 'glob'],
    toolPreferences: {
      'read': 0.8,
      'write': 0.8,
      'edit': 0.7,
      'bash': 0.7,
      'grep': 0.8,
      'glob': 0.7
    },
    maxToolCalls: 15,
    toolTimeout: 40000
  }
};

/**
 * Get all available templates
 */
export function getAllTemplates(): Record<GenomeTemplateName, GenomeTemplate> {
  return {
    'creative-writer': CREATIVE_WRITER_TEMPLATE,
    'code-expert': CODE_EXPERT_TEMPLATE,
    'data-analyst': DATA_ANALYST_TEMPLATE,
    'problem-solver': PROBLEM_SOLVER_TEMPLATE
  };
}

/**
 * Get a specific template by name
 */
export function getTemplate(name: GenomeTemplateName): GenomeTemplate {
  const templates = getAllTemplates();
  return templates[name];
}

/**
 * Get all template names
 */
export function getTemplateNames(): GenomeTemplateName[] {
  return ['creative-writer', 'code-expert', 'data-analyst', 'problem-solver'];
}
