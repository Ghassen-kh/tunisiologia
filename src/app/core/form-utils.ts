import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/** Turns an API/auth error into a message that can be shown to the user. */
export function errorMessage(err: unknown): string {
  if (err instanceof HttpErrorResponse) {
    return err.status === 0
      ? 'Cannot reach the API. Start it with "npm run api".'
      : `The server returned an error (${err.status}). Please try again.`;
  }
  return err instanceof Error ? err.message : 'Something went wrong. Please try again.';
}

/** Group validator: sets `mismatch` when the two named controls differ. */
export function matchFields(a: string, b: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const first = group.get(a)?.value;
    const second = group.get(b)?.value;
    return first && second && first !== second ? { mismatch: true } : null;
  };
}

/** Requires at least one letter and one digit. */
export const letterAndDigit: ValidatorFn = (control) => {
  const value = String(control.value ?? '');
  return !value || (/[a-z]/i.test(value) && /\d/.test(value)) ? null : { weak: true };
};
