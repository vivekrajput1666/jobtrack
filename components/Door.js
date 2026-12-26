import { Logo } from './Header';
import { ThemeToggle } from './Theme';

// The narrow page used for logging in and for plain text.
export default function Door({ title, wide, children }) {
  return (
    <main className={wide ? 'door wide' : 'door'}>
      <div className="title"><Logo /><ThemeToggle /></div>
      <h1>{title}</h1>
      {children}
    </main>
  );
}
