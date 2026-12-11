// Everything that talks to the network lives here. Today it reads a JSON file;
// in Module 4 the same function will call our own API instead.

export async function fetchMenu() {
  const response = await fetch('data/menu.json');
  // fetch only throws when the network fails. A 404 or 500 still "succeeds",
  // so we must check the status ourselves.
  if (!response.ok) {
    throw new Error(`Menu request failed: ${response.status}`);
  }
  return response.json();
}
