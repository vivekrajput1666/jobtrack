// A company's first letter on its own colour. The same name always gets the same colour.
export default function Avatar({ name, large }) {
  let hue = 0;
  for (const letter of name) hue = (hue * 31 + letter.codePointAt(0)) % 360;
  return (
    <span className={large ? 'avatar large' : 'avatar'} style={{ '--hue': hue }} aria-hidden="true">
      {[...name][0]?.toUpperCase()}
    </span>
  );
}
