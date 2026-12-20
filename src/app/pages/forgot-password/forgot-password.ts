import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../../core/auth.service';
import { errorMessage, letterAndDigit, matchFields } from '../../core/form-utils';

type Step = 'request' | 'reset' | 'done';

/**
 * Password reset against the fake API. A real backend would email a reset link;
 * json-server cannot send mail, so after the account is found the new password
 * is set directly on this page.
 */
@Component({
  selector: 'app-forgot-password',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    PasswordModule,
  ],
  templateUrl: './forgot-password.html',
  styleUrl: './forgot-password.scss',
})
export class ForgotPassword implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  /** Optional `?email=` query param, passed from the login page. */
  readonly email = input<string>();

  protected readonly step = signal<Step>('request');
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly submitted = signal(false);
  private userId = '';

  protected readonly requestForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected readonly resetForm = this.fb.group(
    {
      password: ['', [Validators.required, Validators.minLength(8), letterAndDigit]],
      confirm: ['', [Validators.required]],
    },
    { validators: matchFields('password', 'confirm') },
  );

  ngOnInit(): void {
    const email = this.email();
    if (email) this.requestForm.patchValue({ email });
  }

  protected get accountEmail(): string {
    return this.requestForm.controls.email.value.trim().toLowerCase();
  }

  protected invalid(name: 'email' | 'password' | 'confirm'): boolean {
    const shown = (touched: boolean) => touched || this.submitted();
    if (name === 'email') {
      const c = this.requestForm.controls.email;
      return shown(c.touched) && c.invalid;
    }
    const c = this.resetForm.controls[name];
    if (name === 'confirm') {
      return shown(c.touched) && (c.invalid || this.resetForm.hasError('mismatch'));
    }
    return shown(c.touched) && c.invalid;
  }

  protected findAccount(): void {
    this.submitted.set(true);
    this.error.set(null);
    if (this.requestForm.invalid) {
      this.requestForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.requestPasswordReset(this.accountEmail).subscribe({
      next: (id) => {
        this.userId = id;
        this.loading.set(false);
        this.submitted.set(false);
        this.step.set('reset');
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }

  protected savePassword(): void {
    this.submitted.set(true);
    this.error.set(null);
    if (this.resetForm.invalid) {
      this.resetForm.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.auth.resetPassword(this.userId, this.resetForm.controls.password.value).subscribe({
      next: () => {
        this.loading.set(false);
        this.step.set('done');
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }

  protected backToLogin(): void {
    this.router.navigate(['/login'], { queryParams: { email: this.accountEmail } });
  }

  protected changeEmail(): void {
    this.step.set('request');
    this.error.set(null);
    this.submitted.set(false);
    this.resetForm.reset();
  }
}
