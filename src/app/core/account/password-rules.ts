import { AbstractControl, ValidationErrors } from '@angular/forms';

/** The same as on the Mac: it is the same account. */
const MIN_PASSWORD = 6;

export function longEnough({ value }: AbstractControl): ValidationErrors | null {
  return value && value.length < MIN_PASSWORD ? { short: true } : null;
}

/** For the second box. The first one is `password` in the same form. */
export function sameAsPassword(control: AbstractControl): ValidationErrors | null {
  return control.value === control.parent?.get('password')?.value ? null : { different: true };
}
