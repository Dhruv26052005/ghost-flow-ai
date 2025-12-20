/**
 * AI Command Center
 * 
 * Natural language operations interface for workflow management.
 * Simulates an AI-powered DevOps assistant that can:
 * - Parse human commands
 * - Execute bulk operations
 * - Provide intelligent automation
 * 
 * This demonstrates how AI can simplify complex operational tasks.
 */

import { WorkflowContext, WorkflowStatus } from './types';

// Supported AI command intents
export enum CommandIntent {
  RETRY = 'retry',
  CANCEL = 'cancel',
  STATUS = 'status',
  APPROVE_ALL = 'approve_all'
}

// Supported filters for targeting workflows
export enum WorkflowFilter {
  FAILED = 'failed',
  SUSPENDED = 'suspended',
  ALL = 'all',
  TODAY = 'today',
  HIGH_VALUE = 'high_value'
}

export interface ParsedCommand {
  intent: CommandIntent;
  filter: WorkflowFilter;
  confidence: number; // 0.0 to 1.0
  rawCommand: string;
}

export interface CommandResult {
  success: boolean;
  message: string;
  affectedWorkflows: string[];
  details?: any;
}

export class AICommandCenter {
  
  /**
   * Parse natural language command into structured intent
   * 
   * This is a mock LLM parser - in production, this would call GPT-4 or similar.
   * For the hackathon, we implement simple pattern matching.
   * 
   * @param command - Natural language command
   * @returns Parsed intent with confidence score
   */
  static parseCommand(command: string): ParsedCommand {
    const lowerCommand = command.toLowerCase().trim();

    console.log('[AI Command] Parsing:', command);

    // Intent detection patterns
    const patterns = {
      retry: /retry|resume|rerun|restart/i,
      cancel: /cancel|abort|stop|terminate/i,
      status: /status|health|check|info/i,
      approve: /approve|authorize|accept/i
    };

    // Filter detection patterns
    const filterPatterns = {
      failed: /failed|error|broken/i,
      suspended: /suspended|paused|waiting|pending approval/i,
      today: /today|recent|latest/i,
      high_value: /high[- ]value|expensive|large/i
    };

    // Detect intent
    let intent: CommandIntent = CommandIntent.STATUS; // default
    let confidence = 0.5;

    if (patterns.retry.test(lowerCommand)) {
      intent = CommandIntent.RETRY;
      confidence = 0.9;
    } else if (patterns.cancel.test(lowerCommand)) {
      intent = CommandIntent.CANCEL;
      confidence = 0.9;
    } else if (patterns.approve.test(lowerCommand)) {
      intent = CommandIntent.APPROVE_ALL;
      confidence = 0.85;
    } else if (patterns.status.test(lowerCommand)) {
      intent = CommandIntent.STATUS;
      confidence = 0.8;
    }

    // Detect filter
    let filter: WorkflowFilter = WorkflowFilter.ALL; // default

    if (filterPatterns.failed.test(lowerCommand)) {
      filter = WorkflowFilter.FAILED;
    } else if (filterPatterns.suspended.test(lowerCommand)) {
      filter = WorkflowFilter.SUSPENDED;
    } else if (filterPatterns.today.test(lowerCommand)) {
      filter = WorkflowFilter.TODAY;
    } else if (filterPatterns.high_value.test(lowerCommand)) {
      filter = WorkflowFilter.HIGH_VALUE;
    }

    const parsed: ParsedCommand = {
      intent,
      filter,
      confidence,
      rawCommand: command
    };

    console.log('[AI Command] Parsed intent:', parsed);

    return parsed;
  }

  /**
   * Filter workflows based on criteria
   * @param workflows - All workflows
   * @param filter - Filter type
   * @returns Filtered workflows
   */
  static filterWorkflows(
    workflows: WorkflowContext[],
    filter: WorkflowFilter
  ): WorkflowContext[] {
    switch (filter) {
      case WorkflowFilter.FAILED:
        return workflows.filter(w => 
          w.status === WorkflowStatus.FAILED && !w.metadata.suspended
        );

      case WorkflowFilter.SUSPENDED:
        return workflows.filter(w => 
          w.metadata.suspended === true
        );

      case WorkflowFilter.TODAY:
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        
        return workflows.filter(w => {
          const workflowDate = new Date(w.startTime);
          return workflowDate >= todayStart;
        });

      case WorkflowFilter.HIGH_VALUE:
        return workflows.filter(w => {
          const amount = w.metadata?.initialInput?.amount || 0;
          return parseFloat(amount.toString()) >= 50;
        });

      case WorkflowFilter.ALL:
      default:
        return workflows;
    }
  }

  /**
   * Generate AI-style response message
   * Makes the system feel more intelligent and conversational
   */
  static generateResponseMessage(
    intent: CommandIntent,
    filter: WorkflowFilter,
    count: number
  ): string {
    const filterName = filter === WorkflowFilter.ALL ? 'workflows' : `${filter} workflows`;

    switch (intent) {
      case CommandIntent.RETRY:
        return count > 0
          ? `✅ Initiated retry for ${count} ${filterName}. Recovery agents are now processing...`
          : `ℹ️ No ${filterName} found to retry.`;

      case CommandIntent.APPROVE_ALL:
        return count > 0
          ? `✅ Approved ${count} suspended workflows. Automatic recovery will now proceed.`
          : `ℹ️ No suspended workflows requiring approval.`;

      case CommandIntent.CANCEL:
        return count > 0
          ? `✅ Cancelled ${count} ${filterName}. These workflows are now marked as terminated.`
          : `ℹ️ No ${filterName} found to cancel.`;

      case CommandIntent.STATUS:
        return `📊 Found ${count} ${filterName} in the system.`;

      default:
        return `Processed ${count} workflows.`;
    }
  }

  /**
   * Extract workflow IDs for logging
   */
  static extractWorkflowIds(workflows: WorkflowContext[]): string[] {
    return workflows.map(w => w.workflowId);
  }
}
