/**
 * Data Sanitization Agent (Day 2)
 * 
 * Automatically fixes bad input data when ValidateAndNormalizeInput fails.
 * 
 * Capabilities:
 * - Trim whitespace
 * - Remove currency symbols ($, €, £)
 * - Convert numeric strings to numbers
 * - Fix simple email mistakes (add missing @)
 */

import { Agent, RecoveryAction } from './types';
import { WorkflowContext, StepStatus } from '../core/types';

export class DataSanitizationAgent extends Agent {
  name = 'DataSanitizationAgent';

  /**
   * Check if this agent can handle the failure
   * Only handles ValidateAndNormalizeInput failures
   */
  canHandle(context: WorkflowContext): boolean {
    // Find the last failed step
    const lastStep = context.steps[context.steps.length - 1];
    
    if (!lastStep) return false;
    
    // Only handle validation failures
    return (
      lastStep.stepName === 'ValidateAndNormalizeInput' &&
      lastStep.status === StepStatus.FAILED
    );
  }

  /**
   * Execute data sanitization
   */
  async recover(context: WorkflowContext): Promise<RecoveryAction> {
    console.log(`[${this.name}] Attempting to sanitize input data...`);

    // Get the original input from metadata
    const rawInput = context.metadata?.initialInput;
    
    if (!rawInput) {
      return {
        agentName: this.name,
        actionTaken: 'No input data found to sanitize',
        success: false,
        timestamp: new Date().toISOString(),
        reason: 'Missing initial input in workflow metadata'
      };
    }

    try {
      // Sanitize the input
      const sanitized = this.sanitizeInput(rawInput);
      
      console.log(`[${this.name}] Original input:`, rawInput);
      console.log(`[${this.name}] Sanitized input:`, sanitized);

      return {
        agentName: this.name,
        actionTaken: 'Sanitized input data (trimmed strings, removed currency symbols, fixed email)',
        correctedData: sanitized,
        success: true,
        timestamp: new Date().toISOString()
      };
      
    } catch (error: any) {
      return {
        agentName: this.name,
        actionTaken: 'Failed to sanitize input',
        success: false,
        timestamp: new Date().toISOString(),
        reason: error.message
      };
    }
  }

  /**
   * Sanitize input data
   */
  private sanitizeInput(input: any): any {
    const sanitized: any = {};

    // Sanitize orderId
    if (input.orderId !== undefined && input.orderId !== null) {
      sanitized.orderId = String(input.orderId).trim();
    } else if (input.order_id) {
      // Fix common typo: order_id → orderId
      sanitized.orderId = String(input.order_id).trim();
    }

    // Sanitize amount
    if (input.amount !== undefined && input.amount !== null) {
      sanitized.amount = this.sanitizeAmount(input.amount);
    }

    // Sanitize email
    if (input.email !== undefined && input.email !== null) {
      sanitized.email = this.sanitizeEmail(input.email);
    } else if (input.userEmail || input.user_email) {
      // Fix common field name variations
      const emailField = input.userEmail || input.user_email;
      sanitized.email = this.sanitizeEmail(emailField);
    }

    return sanitized;
  }

  /**
   * Clean amount field (remove currency symbols, convert to number)
   */
  private sanitizeAmount(amount: any): number {
    if (typeof amount === 'number') {
      return amount;
    }

    let cleaned = String(amount).trim();
    
    // Remove currency symbols
    cleaned = cleaned.replace(/[$€£¥₹]/g, '');
    
    // Remove commas (thousand separators)
    cleaned = cleaned.replace(/,/g, '');
    
    // Remove spaces
    cleaned = cleaned.replace(/\s/g, '');
    
    const num = parseFloat(cleaned);
    
    return isNaN(num) ? 0 : num;
  }

  /**
   * Clean email field
   */
  private sanitizeEmail(email: any): string {
    let cleaned = String(email).trim().toLowerCase();
    
    // If missing @ but has common domain, try to fix
    if (!cleaned.includes('@')) {
      // Check if it looks like username followed by domain
      // e.g., "userexample.com" → "user@example.com"
      const match = cleaned.match(/^([a-zA-Z0-9._-]+)(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com)$/);
      if (match) {
        cleaned = `${match[1]}@${match[2]}`;
        console.log(`[${this.name}] Fixed email: added missing @`);
      }
    }
    
    return cleaned;
  }
}
