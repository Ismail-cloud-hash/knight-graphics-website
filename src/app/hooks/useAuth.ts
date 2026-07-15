import { useState, useEffect } from 'react';
import { getSession, onAuthStateChange } from '../lib/auth';
import type { Session } from '../lib/auth';

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSession().then(s => {
      setSession(s);
      setLoading(false);
    });

    const subscription = onAuthStateChange(s => {
      setSession(s);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  return { session, user: session?.user ?? null, loading, isAdmin: !!session };
}
