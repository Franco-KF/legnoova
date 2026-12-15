export const PLAN_FILTERS = [
  { value: "", label: "All plans" },
  { value: "free", label: "Free" },
  { value: "analyze", label: "Forex Essentials" },
  { value: "broker", label: "MT5 Automation" },
] as const;

export const STATUS_FILTERS = [
  { value: "", label: "All statuses" },
  { value: "active", label: "Active" },
  { value: "trialing", label: "Trialing" },
  { value: "past_due", label: "Past due" },
  { value: "canceled", label: "Canceled" },
  { value: "none", label: "No status" },
] as const;

export function planFilterLabel(value: string): string {
  return PLAN_FILTERS.find((option) => option.value === value)?.label ?? value;
}

export function statusFilterLabel(value: string): string {
  return STATUS_FILTERS.find((option) => option.value === value)?.label ?? value;
}
