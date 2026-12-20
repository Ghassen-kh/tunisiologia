import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AvatarModule } from 'primeng/avatar';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { AuthService } from '../../core/auth.service';
import { ThemeService } from '../../core/theme.service';

@Component({
  selector: 'app-home',
  imports: [AvatarModule, ButtonModule, TagModule],
  template: `
    <header class="topbar">
      <div class="brand"><span class="mark"><i class="pi pi-sun"></i></span> Tunisiologia</div>
      <div class="actions">
        <p-button
          [icon]="theme.dark() ? 'pi pi-sun' : 'pi pi-moon'"
          [rounded]="true"
          [text]="true"
          severity="secondary"
          ariaLabel="Toggle dark mode"
          (onClick)="theme.toggle()"
        />
        <p-button label="Sign out" icon="pi pi-sign-out" severity="secondary" [outlined]="true" (onClick)="logout()" />
      </div>
    </header>

    <main class="content">
      @if (auth.user(); as user) {
        <section class="hero">
          <p-avatar [label]="initials(user.name)" shape="circle" size="xlarge" styleClass="avatar" />
          <div>
            <h1>Welcome to Tunisiologia, {{ user.name.split(' ')[0] }}</h1>
            <p>Explore the culture, history and people of Tunisia.</p>
            <div class="meta">
              <p-tag [value]="user.role" severity="info" />
              <span>{{ user.email }}</span>
            </div>
          </div>
        </section>
      }
    </main>
  `,
  styles: `
    :host { display: block; min-height: 100dvh; background: var(--app-bg); color: var(--p-text-color); }
    .topbar { display: flex; justify-content: space-between; align-items: center; padding: 1rem 2rem;
      border-bottom: 1px solid var(--p-content-border-color); background: var(--p-content-background); }
    .brand { display: flex; align-items: center; gap: .6rem; font-weight: 700; font-size: 1.15rem; }
    .mark { display: inline-grid; place-items: center; width: 2.25rem; height: 2.25rem; border-radius: .7rem;
      color: #fff; background: linear-gradient(135deg, #f97316, #e11d48); }
    .actions { display: flex; gap: .5rem; align-items: center; }
    .content { max-width: 60rem; margin: 0 auto; padding: 3rem 2rem; }
    .hero { display: flex; gap: 1.5rem; align-items: center; padding: 2rem; border-radius: 1.25rem;
      background: var(--p-content-background); border: 1px solid var(--p-content-border-color); }
    h1 { margin: 0 0 .35rem; font-size: 1.75rem; letter-spacing: -.02em; }
    p { margin: 0 0 1rem; color: var(--p-text-muted-color); }
    .meta { display: flex; gap: .75rem; align-items: center; font-size: .9rem; color: var(--p-text-muted-color); }
    :host ::ng-deep .avatar { background: var(--p-primary-color); color: var(--p-primary-contrast-color); }
  `,
})
export class Home {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  private readonly router = inject(Router);

  protected initials(name: string): string {
    return name
      .split(' ')
      .map((p) => p[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }

  protected logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
