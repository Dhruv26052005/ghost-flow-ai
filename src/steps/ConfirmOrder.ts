/**
 * Step 4: Confirm Order
 * 
 * Final step that marks the workflow as completed.
 * Saves final order status to state.
 */

import { Step, WorkflowContext } from '../core/types';

interface ConfirmInput {
  orderId: string;
  transactionId: string;
  amount: number;
}

interface ConfirmResult {
  orderId: string;
  transactionId: string;
  status: 'CONFIRMED';
  amount: number;
  confirmedAt: string;
  message: string;
}

export class ConfirmOrder extends Step {
  name = 'ConfirmOrder';

  async execute(input: ConfirmInput, context: WorkflowContext): Promise<ConfirmResult> {
    console.log(`[${this.name}] Confirming order:`, input.orderId);

    // Simulate async confirmation
    await this.sleep(100);

    const result: ConfirmResult = {
      orderId: input.orderId,
      transactionId: input.transactionId,
      status: 'CONFIRMED',
      amount: input.amount,
      confirmedAt: new Date().toISOString(),
      message: `Order ${input.orderId} has been successfully confirmed and processed.`
    };

    console.log(`[${this.name}] Order confirmed successfully:`, input.orderId);

    return result;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
