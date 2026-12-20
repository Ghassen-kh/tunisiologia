import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, delay, map, switchMap } from 'rxjs';
import { environment } from './environment';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface UserRecord extends User {
  password: string;
}

interface Session {
  user: User;
  token: string;
}

const STORAGE_KEY = 'tunisiologia.session';
/** Artificial latency so loading states are visible, like a real API. */
const LATENCY_MS = 600;

/**
 * Authentication against the json-server fake API (db.json).
 * json-server has no real auth endpoint, so users are looked up by email
 * and passwords are compared client-side. This is for local development only.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly usersUrl = `${environment.apiUrl}/users`;
  private readonly session = signal<Session | null>(this.restore());

  readonly user = computed(() => this.session()?.user ?? null);
  readonly isAuthenticated = computed(() => this.session() !== null);

  login(email: string, password: string, remember: boolean): Observable<User> {
    return this.findByEmail(email).pipe(
      map((record) => {
        if (!record || record.password !== password) {
          throw new Error('Invalid email or password.');
        }
        return this.startSession(record, remember);
      }),
    );
  }

  /** Creates the account, then signs the new user in. */
  register(name: string, email: string, password: string): Observable<User> {
    const normalized = normalize(email);
    return this.findByEmail(normalized).pipe(
      switchMap((existing) => {
        if (existing) {
          throw new Error('An account with this email already exists.');
        }
        const record: Omit<UserRecord, 'id'> = {
          name: name.trim(),
          email: normalized,
          password,
          role: 'Member',
        };
        return this.http.post<UserRecord>(this.usersUrl, record);
      }),
      map((created) => this.startSession(created, true)),
    );
  }

  /** Step 1 of the reset flow: returns the account id for this email. */
  requestPasswordReset(email: string): Observable<string> {
    return this.findByEmail(email).pipe(
      map((record) => {
        if (!record) {
          throw new Error('No account found with this email address.');
        }
        return record.id;
      }),
    );
  }

  /** Step 2 of the reset flow: stores the new password. */
  resetPassword(userId: string, password: string): Observable<void> {
    return this.http
      .patch<UserRecord>(`${this.usersUrl}/${encodeURIComponent(userId)}`, { password })
      .pipe(
        delay(LATENCY_MS),
        map(() => undefined),
      );
  }

  logout(): void {
    this.session.set(null);
    localStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_KEY);
  }

  private findByEmail(email: string): Observable<UserRecord | undefined> {
    const normalized = normalize(email);
    return this.http.get<UserRecord[]>(this.usersUrl, { params: { email: normalized } }).pipe(
      delay(LATENCY_MS),
      map((users) => users.find((u) => u.email.toLowerCase() === normalized)),
    );
  }

  private startSession(record: UserRecord, remember: boolean): User {
    const { password: _ignored, ...user } = record;
    const session: Session = { user, token: crypto.randomUUID() };
    this.session.set(session);
    (remember ? localStorage : sessionStorage).setItem(STORAGE_KEY, JSON.stringify(session));
    return user;
  }

  private restore(): Session | null {
    const raw = localStorage.getItem(STORAGE_KEY) ?? sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Session;
    } catch {
      return null;
    }
  }
}

function normalize(email: string): string {
  return email.trim().toLowerCase();
}
