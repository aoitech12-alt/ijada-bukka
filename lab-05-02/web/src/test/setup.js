// Adds matchers like expect(element).toBeInTheDocument()
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

afterEach(() => {
  cleanup();             // remove what each test rendered
  localStorage.clear();  // start every test with an empty cart
});
