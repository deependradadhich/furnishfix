import { type VariantProps, cva } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-badge px-2.5 py-1 text-small font-medium whitespace-nowrap before:size-1.5 before:rounded-full before:content-['']",
  {
    variants: {
      variant: {
        neutral: "bg-background text-ink-secondary before:bg-ink-muted",
        primary: "bg-primary-soft text-primary before:bg-primary",
        success: "bg-success-soft text-success before:bg-success",
        warning: "bg-warning-soft text-warning before:bg-warning",
        danger: "bg-danger-soft text-danger before:bg-danger",
        info: "bg-info-soft text-info before:bg-info",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function Badge({ className, variant, dot = true, ...props }: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant }), !dot && "before:hidden", className)}
      {...props}
    />
  );
}

const PROJECT_STAGE_VARIANT = {
  DESIGN: "info",
  PROCUREMENT: "warning",
  EXECUTION: "primary",
  FINISHING: "neutral",
  HANDOVER: "success",
} as const;

const PROJECT_STAGE_LABEL = {
  DESIGN: "Design Phase",
  PROCUREMENT: "Procurement",
  EXECUTION: "Execution",
  FINISHING: "Finishing",
  HANDOVER: "Handover",
} as const;

export function StageBadge({ stage }: { stage: keyof typeof PROJECT_STAGE_VARIANT }) {
  return <Badge variant={PROJECT_STAGE_VARIANT[stage]}>{PROJECT_STAGE_LABEL[stage]}</Badge>;
}

const TASK_STATUS_VARIANT = {
  TODO: "neutral",
  IN_PROGRESS: "primary",
  COMPLETED: "success",
  OVERDUE: "danger",
} as const;

const TASK_STATUS_LABEL = {
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed",
  OVERDUE: "Overdue",
} as const;

export function TaskStatusBadge({ status }: { status: keyof typeof TASK_STATUS_VARIANT }) {
  return <Badge variant={TASK_STATUS_VARIANT[status]}>{TASK_STATUS_LABEL[status]}</Badge>;
}

const TASK_PRIORITY_VARIANT = {
  HIGH: "danger",
  MEDIUM: "warning",
  LOW: "info",
  NONE: "neutral",
} as const;

const TASK_PRIORITY_LABEL = {
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
  NONE: "No Priority",
} as const;

export function PriorityBadge({ priority }: { priority: keyof typeof TASK_PRIORITY_VARIANT }) {
  return <Badge variant={TASK_PRIORITY_VARIANT[priority]}>{TASK_PRIORITY_LABEL[priority]}</Badge>;
}

const QUOTATION_STATUS_VARIANT = {
  DRAFT: "neutral",
  SENT: "info",
  APPROVED: "success",
  REJECTED: "danger",
} as const;

const QUOTATION_STATUS_LABEL = {
  DRAFT: "Draft",
  SENT: "Sent",
  APPROVED: "Approved",
  REJECTED: "Rejected",
} as const;

export function QuotationStatusBadge({ status }: { status: keyof typeof QUOTATION_STATUS_VARIANT }) {
  return <Badge variant={QUOTATION_STATUS_VARIANT[status]}>{QUOTATION_STATUS_LABEL[status]}</Badge>;
}

const PO_STATUS_VARIANT = {
  DRAFT: "neutral",
  SENT: "info",
  CONFIRMED: "primary",
  DELIVERED: "success",
  CANCELLED: "danger",
} as const;

const PO_STATUS_LABEL = {
  DRAFT: "Draft",
  SENT: "Sent",
  CONFIRMED: "Confirmed",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
} as const;

export function PurchaseOrderStatusBadge({ status }: { status: keyof typeof PO_STATUS_VARIANT }) {
  return <Badge variant={PO_STATUS_VARIANT[status]}>{PO_STATUS_LABEL[status]}</Badge>;
}

const PAYMENT_STATUS_VARIANT = {
  PENDING: "warning",
  PAID: "success",
  OVERDUE: "danger",
} as const;

const PAYMENT_STATUS_LABEL = {
  PENDING: "Pending",
  PAID: "Paid",
  OVERDUE: "Overdue",
} as const;

export function PaymentStatusBadge({ status }: { status: keyof typeof PAYMENT_STATUS_VARIANT }) {
  return <Badge variant={PAYMENT_STATUS_VARIANT[status]}>{PAYMENT_STATUS_LABEL[status]}</Badge>;
}

const APPROVAL_STATUS_VARIANT = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
} as const;

const APPROVAL_STATUS_LABEL = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
} as const;

export function ApprovalStatusBadge({ status }: { status: keyof typeof APPROVAL_STATUS_VARIANT }) {
  return <Badge variant={APPROVAL_STATUS_VARIANT[status]}>{APPROVAL_STATUS_LABEL[status]}</Badge>;
}

const BOQ_STATUS_VARIANT = {
  DRAFT: "neutral",
  FINALIZED: "success",
} as const;

const BOQ_STATUS_LABEL = {
  DRAFT: "Draft",
  FINALIZED: "Finalized",
} as const;

export function BoqStatusBadge({ status }: { status: keyof typeof BOQ_STATUS_VARIANT }) {
  return <Badge variant={BOQ_STATUS_VARIANT[status]}>{BOQ_STATUS_LABEL[status]}</Badge>;
}

const ORGANIZATION_STATUS_VARIANT = {
  ACTIVE: "success",
  SUSPENDED: "danger",
  INACTIVE: "neutral",
  ARCHIVED: "neutral",
} as const;

const ORGANIZATION_STATUS_LABEL = {
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
  INACTIVE: "Inactive",
  ARCHIVED: "Archived",
} as const;

export function OrganizationStatusBadge({ status }: { status: keyof typeof ORGANIZATION_STATUS_VARIANT }) {
  return <Badge variant={ORGANIZATION_STATUS_VARIANT[status]}>{ORGANIZATION_STATUS_LABEL[status]}</Badge>;
}

const SUBSCRIPTION_STATUS_VARIANT = {
  TRIAL: "warning",
  ACTIVE: "success",
  EXPIRED: "neutral",
  CANCELLED: "danger",
} as const;

const SUBSCRIPTION_STATUS_LABEL = {
  TRIAL: "Trial",
  ACTIVE: "Active",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
} as const;

export function SubscriptionStatusBadge({ status }: { status: keyof typeof SUBSCRIPTION_STATUS_VARIANT }) {
  return <Badge variant={SUBSCRIPTION_STATUS_VARIANT[status]}>{SUBSCRIPTION_STATUS_LABEL[status]}</Badge>;
}

const DEMO_REQUEST_STATUS_VARIANT = {
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
  CONVERTED: "primary",
} as const;

const DEMO_REQUEST_STATUS_LABEL = {
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  CONVERTED: "Converted",
} as const;

export function DemoRequestStatusBadge({ status }: { status: keyof typeof DEMO_REQUEST_STATUS_VARIANT }) {
  return <Badge variant={DEMO_REQUEST_STATUS_VARIANT[status]}>{DEMO_REQUEST_STATUS_LABEL[status]}</Badge>;
}
