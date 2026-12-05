const DUPLICATE_ENTRY = "ER_DUP_ENTRY";

export function isDuplicateEntry(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === DUPLICATE_ENTRY
  );
}