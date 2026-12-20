import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { DividerModule } from 'primeng/divider';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import { PasswordModule } from 'primeng/password';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/form-utils';

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ButtonModule,
    CheckboxModule,
    DividerModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    MessageModule,
    PasswordModule,
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(MessageService);

  /** Optional `?email=` query param, e.g. after a password reset. */
  readonly email = input<string>();

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly submitted = signal(false);

  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    remember: [true],
  });

  protected readonly demoAccounts = [
    { label: 'Admin', email: 'demo@tunisiologia.tn', password: 'Demo@1234' },
    { label: 'Editor', email: 'yasmine@tunisiologia.tn', password: 'Yasmine@1234' },
  ];

  ngOnInit(): void {
    const email = this.email();
    if (email) this.form.patchValue({ email });
  }

  protected invalid(name: 'email' | 'password'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.submitted());
  }

  /** Carries a valid typed email over to the forgot-password page. */
  protected emailParam(): Record<string, string> {
    const control = this.form.controls.email;
    return control.valid ? { email: control.value } : {};
  }

  protected fillDemo(account: { email: string; password: string }): void {
    this.form.patchValue({ email: account.email, password: account.password });
    this.error.set(null);
  }

  protected submit(): void {
    this.submitted.set(true);
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { email, password, remember } = this.form.getRawValue();
    this.loading.set(true);
    this.auth.login(email, password, remember).subscribe({
      next: (user) => {
        this.loading.set(false);
        this.toast.add({
          severity: 'success',
          summary: `Welcome back, ${user.name.split(' ')[0]}!`,
          detail: 'You are now signed in.',
          life: 3000,
        });
        this.router.navigate(['/home']);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
