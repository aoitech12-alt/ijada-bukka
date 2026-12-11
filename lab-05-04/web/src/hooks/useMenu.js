import { useEffect, useState } from 'react';
import { fetchMenu } from '../lib/api.js';

// A custom hook: loads the menu once and reports loading and errors.
export function useMenu() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0); // bump to try again

  useEffect(() => {
    // If the page goes away before the request finishes, cancel it so we
    // don't set state on a component that's gone.
    const controller = new AbortController();
    fetchMenu({ signal: controller.signal })
      .then((data) => {
        setMenu(data);
        setError(null);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort(); // the effect's clean-up function
  }, [attempt]); // run again whenever `attempt` changes

  function retry() {
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  return { menu, loading, error, retry };
}
