/**
 * Payment Processing Workflow
 * 
 * Orchestrates the complete payment flow through 4 steps:
 * 1. ValidateAndNormalizeInput - Validate input data
 * 2. ReserveOrder - Reserve the order
 * 3. ChargePayment - Charge payment (FAILS with ProviderA)
 * 4. ConfirmOrder - Confirm order completion
 */

import { WorkflowDefinition } from '../core/types';
import { ValidateAndNormalizeInput } from '../steps/ValidateAndNormalizeInput';
import { ReserveOrder } from '../steps/ReserveOrder';
import { ChargePayment } from '../steps/ChargePayment';
import { ConfirmOrder } from '../steps/ConfirmOrder';

export const PaymentProcessingWorkflow: WorkflowDefinition = {
  name: 'PaymentProcessingWorkflow',
  steps: [
    new ValidateAndNormalizeInput(),
    new ReserveOrder(),
    new ChargePayment(),  // This will fail with ProviderA (default)
    new ConfirmOrder()
  ]
};
