import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { CreditCard, AlertTriangle, CheckCircle } from 'lucide-react';
import { Customer } from '../../lib/data-store';
import { getCreditUtilizationColor, getCreditUtilizationLabel } from '../../lib/enhancements-utils';

interface CreditLimitIndicatorProps {
  customer: Customer;
  additionalAmount?: number;
  compact?: boolean;
}

export function CreditLimitIndicator({ customer, additionalAmount = 0, compact = false }: CreditLimitIndicatorProps) {
  // If no credit limit, it's a cash customer
  if (customer.creditLimit <= 0) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
          <CheckCircle className="size-3 mr-1" />
          Cash Customer
        </Badge>
      </div>
    );
  }

  const currentBalance = customer.balance;
  const projectedBalance = currentBalance + additionalAmount;
  const availableCredit = customer.creditLimit - currentBalance;
  const projectedAvailable = customer.creditLimit - projectedBalance;
  
  const currentUtilization = (currentBalance / customer.creditLimit) * 100;
  const projectedUtilization = (projectedBalance / customer.creditLimit) * 100;

  const utilizationColor = getCreditUtilizationColor(projectedUtilization);
  const utilizationLabel = getCreditUtilizationLabel(projectedUtilization);

  const isExceeding = projectedBalance > customer.creditLimit;

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <Badge variant="outline" className={utilizationColor}>
          {utilizationLabel}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {projectedUtilization.toFixed(0)}% Used
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-3 p-3 border rounded-lg bg-slate-50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CreditCard className="size-4 text-muted-foreground" />
          <span className="font-medium text-sm">Credit Limit Status</span>
        </div>
        <Badge variant="outline" className={utilizationColor}>
          {utilizationLabel}
        </Badge>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-muted-foreground">Utilization</span>
          <span className="font-mono font-medium">
            {projectedUtilization.toFixed(1)}%
          </span>
        </div>
        <Progress value={Math.min(projectedUtilization, 100)} className="h-2" />
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <div className="text-muted-foreground mb-0.5">Credit Limit</div>
          <div className="font-mono font-bold">PKR {customer.creditLimit.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-muted-foreground mb-0.5">Current Balance</div>
          <div className="font-mono font-bold">PKR {currentBalance.toLocaleString()}</div>
        </div>
        {additionalAmount > 0 && (
          <>
            <div>
              <div className="text-muted-foreground mb-0.5">This Order</div>
              <div className="font-mono font-bold text-indigo-600">
                + PKR {additionalAmount.toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-muted-foreground mb-0.5">Projected Balance</div>
              <div className={`font-mono font-bold ${isExceeding ? 'text-red-600' : ''}`}>
                PKR {projectedBalance.toLocaleString()}
              </div>
            </div>
          </>
        )}
        <div className="col-span-2">
          <div className="text-muted-foreground mb-0.5">
            {additionalAmount > 0 ? 'Available After Order' : 'Available Credit'}
          </div>
          <div className={`font-mono font-bold text-lg ${isExceeding ? 'text-red-600' : 'text-green-600'}`}>
            PKR {projectedAvailable.toLocaleString()}
          </div>
        </div>
      </div>

      {isExceeding && (
        <div className="flex items-start gap-2 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-800">
          <AlertTriangle className="size-4 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-medium">Credit Limit Exceeded!</div>
            <div className="mt-0.5">
              This order will exceed the customer's credit limit by PKR {Math.abs(projectedAvailable).toLocaleString()}.
              Admin approval may be required.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
