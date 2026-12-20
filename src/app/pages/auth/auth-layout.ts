import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ThemeService } from '../../core/theme.service';

/** Split-screen shell shared by the login, register and forgot-password pages. */
@Component({
  selector: 'app-auth-layout',
  imports: [RouterOutlet, ButtonModule],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
})
export class AuthLayout {
  protected readonly theme = inject(ThemeService);
}
