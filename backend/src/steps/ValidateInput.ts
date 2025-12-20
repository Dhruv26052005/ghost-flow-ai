/**
 * Step 1: Validate Input
 * 
 * Validates required fields and normalizes data types.
 * Ensures data integrity before workflow execution.
 */

export interface PaymentInput {
  orderId: string;
  amount: number | string;
  email: string;
}

export interface ValidatedPaymentData {
  orderId: string;
  amount: number;
  email: string;
  validatedAt: string;
}

export class ValidateInput {
  name = 'ValidateInput';

  async execute(input: PaymentInput): Promise<ValidatedPaymentData> {
    console.log(`[${this.name}] Validating input:`, input);

    // Check required fields
    if (!input.orderId) {
      throw new Error('Validation failed: orderId is required');
    }
    if (!input.amount) {
      throw new Error('Validation failed: amount is required');
    }
    if (!input.email) {
      throw new Error('Validation failed: email is required');
    }

    // Validate orderId type
    if (typeof input.orderId !== 'string' || input.orderId.trim().length === 0) {
      throw new Error('Validation failed: orderId must be a non-empty string');
    }

    // Normalize amount to number
    let normalizedAmount: number;
    if (typeof input.amount === 'string') {
      normalizedAmount = parseFloat(input.amount);
    } else if (typeof input.amount === 'number') {
      normalizedAmount = input.amount;
    } else {
      throw new Error('Validation failed: amount must be a number or numeric string');
    }

    if (isNaN(normalizedAmount) || normalizedAmount <= 0) {
      throw new Error('Validation failed: amount must be a positive number');
    }

    // Validate email format
    if (typeof input.email !== 'string' || !input.email.includes('@')) {
      throw new Error('Validation failed: email must be a valid email address');
    }

    const validatedData: ValidatedPaymentData = {
      orderId: input.orderId.trim(),
      amount: normalizedAmount,
      email: input.email.trim().toLowerCase(),
      validatedAt: new Date().toISOString()
    };

    console.log(`[${this.name}] ✓ Validation successful`);
    return validatedData;
  }
}
