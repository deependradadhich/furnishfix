import { Card } from "@/components/ui/card";
import { formatCurrency } from "@/lib/format";
import type { QuotationStatus } from "@/generated/prisma/enums";

const QUOTATION_STATUS_LABEL: Record<QuotationStatus, string> = {
  DRAFT: "Draft",
  SENT: "Sent",
  APPROVED: "Approved",
  REJECTED: "Rejected",
};

export interface FinancialSummaryData {
  quotationTotalsByStatus: Partial<Record<QuotationStatus, number>>;
  approvedQuotationTotal: number;
  clientReceived: number;
  clientOutstanding: number;
  vendorPaid: number;
  vendorOutstanding: number;
}

export function FinancialSummary({ data }: { data: FinancialSummaryData }) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <p className="text-small text-ink-muted">Approved Quotation Value</p>
          <p className="mt-1 text-h2 font-bold text-ink">{formatCurrency(data.approvedQuotationTotal)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-small text-ink-muted">Client Payments Received</p>
          <p className="mt-1 text-h2 font-bold text-success">{formatCurrency(data.clientReceived)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-small text-ink-muted">Client Outstanding</p>
          <p className="mt-1 text-h2 font-bold text-warning">{formatCurrency(data.clientOutstanding)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-small text-ink-muted">Vendor Outstanding</p>
          <p className="mt-1 text-h2 font-bold text-ink">{formatCurrency(data.vendorOutstanding)}</p>
        </Card>
      </div>

      <Card className="flex flex-col gap-2 p-5">
        <p className="text-small font-medium text-ink-secondary">Quotation Totals by Status</p>
        <div className="flex flex-col divide-y divide-border">
          {(Object.keys(QUOTATION_STATUS_LABEL) as QuotationStatus[]).map((status) => (
            <div key={status} className="flex items-center justify-between py-2 text-small">
              <span className="text-ink-muted">{QUOTATION_STATUS_LABEL[status]}</span>
              <span className="font-medium text-ink">
                {formatCurrency(data.quotationTotalsByStatus[status] ?? 0)}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="flex flex-col gap-2 p-5">
        <p className="text-small font-medium text-ink-secondary">Vendor Payments</p>
        <div className="flex items-center justify-between py-2 text-small">
          <span className="text-ink-muted">Paid</span>
          <span className="font-medium text-ink">{formatCurrency(data.vendorPaid)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-border py-2 text-small">
          <span className="text-ink-muted">Outstanding</span>
          <span className="font-medium text-ink">{formatCurrency(data.vendorOutstanding)}</span>
        </div>
      </Card>
    </div>
  );
}
