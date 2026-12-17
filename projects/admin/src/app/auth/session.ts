import { Injectable, inject, signal } from '@angular/core';
import { adminClient, configured } from '@shared/supabase/client';
import { NewsStore } from '../features/news/news-store';

@Injectable({ providedIn: 'root' })
export class Session {
  readonly busy = signal(false);
  readonly authorized = signal(false);
  readonly error = signal('');
  readonly configured = configured;
  private readonly news = inject(NewsStore);

  constructor() {
    if (configured) void this.login();
  }

  async login(email?: string, password?: string) {
    if (this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const db = await adminClient();
      if (email && password) {
        const { error } = await db.auth.signInWithPassword({ email, password });
        if (error) {
          this.error.set(
            error.code === 'invalid_credentials'
              ? 'Adresse e-mail ou mot de passe incorrect. Vérifiez vos identifiants et réessayez.'
              : error.status === 429
                ? 'Trop de tentatives. Patientez quelques minutes avant de réessayer.'
                : error.code === 'email_not_confirmed'
                  ? 'Confirmez votre adresse e-mail avant de vous connecter.'
                  : 'Connexion impossible. Vérifiez votre connexion Internet et réessayez.',
          );
          return;
        }
      } else {
        db.auth.onAuthStateChange((event, session) => {
          if (this.authorized() && (event === 'SIGNED_OUT' || session?.user.id !== this.userId)) {
            this.authorized.set(false);
            location.reload();
          }
        });
      }
      const {
        data: { session },
      } = await db.auth.getSession();
      if (!session) return;
      const { data, error } = await db.rpc('is_admin');
      if (error) throw error;
      if (data !== true) {
        await db.auth.signOut({ scope: 'local' });
        this.error.set('Ce compte n’a pas accès à l’administration.');
        return;
      }
      this.userId = session.user.id;
      await this.news.load();
      this.authorized.set(true);
    } catch {
      this.error.set(
        'Administration indisponible. Vérifiez la connexion et les migrations Supabase.',
      );
    } finally {
      this.busy.set(false);
    }
  }

  userId = '';
  async logout() {
    const db = await adminClient();
    const { error } = await db.auth.signOut({ scope: 'local' });
    if (error) this.error.set('Déconnexion impossible. Réessayez.');
  }
}
