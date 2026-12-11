import { useEffect, useState } from 'react';
import { AuthContext } from './auth-context.js';
import * as api from '../lib/api.js';

// Knows who is logged in. On start it asks the API "who am I?"; the answer
// comes from the HttpOnly cookie, which this code can't (and needn't) read.
export default function AuthProvider({ children }) {
  const [owner, setOwner] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api.fetchMe()
      .then(setOwner)
      .catch(() => setOwner(null))
      .finally(() => setChecking(false));
  }, []);

  const value = {
    owner,
    checking,
    async login(email, password) {
      setOwner(await api.login(email, password));
    },
    async logout() {
      await api.logout();
      setOwner(null);
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
