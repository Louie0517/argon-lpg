export const orderSteps = {
  PENDINGS: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["OUT_OF_DELIVERY", "CANCELLED"],
  OUT_OF_DELIVERY: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
} as const;

export function orderStatusLabel(status: string) {
  if (status === "PENDINGS") return "Pending";
  if (status === "OUT_OF_DELIVERY") return "Out for delivery";
  return status.toLowerCase().replaceAll("_", " ").replace(/^./, (first) => first.toUpperCase());
}

export function isOpenOrder(status: keyof typeof orderSteps | null) {
  return status === "PENDINGS" || status === "CONFIRMED" || status === "OUT_OF_DELIVERY";
}
