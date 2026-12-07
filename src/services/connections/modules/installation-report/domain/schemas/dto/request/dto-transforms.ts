import { Transform } from 'class-transformer';

export function toOptionalNullableNumber({
  value,
}: {
  value: unknown;
}): number | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? (value as number) : parsed;
}

export function toOptionalNullableBoolean({
  value,
}: {
  value: unknown;
}): boolean | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'true') return true;
    if (normalized === 'false') return false;
  }
  return value as boolean;
}

export const OptionalNullableNumberTransform = () =>
  Transform(toOptionalNullableNumber);

export const OptionalNullableBooleanTransform = () =>
  Transform(toOptionalNullableBoolean);
