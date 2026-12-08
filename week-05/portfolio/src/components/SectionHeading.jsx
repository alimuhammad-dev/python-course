export default function SectionHeading({ id, label, description, children }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow section-kicker">{label}</p>
        <h2 id={id} tabIndex={-1}>{children}</h2>
      </div>
      {description && <p>{description}</p>}
    </div>
  );
}
