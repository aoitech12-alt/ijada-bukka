// Worked out once when the app loads, not on every render.
const YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer>
      <address>12 Herbert Macaulay Way, Yaba, Lagos</address>
      <p><small>© {YEAR} Mama Titi's Bukka. A practice project from the Ijada Full-Stack Web Development course.</small></p>
    </footer>
  );
}
