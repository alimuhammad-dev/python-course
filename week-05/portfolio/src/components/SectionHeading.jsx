export default function SectionHeading({ label, description, children }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{label}</p>
        <h2>{children}</h2>
      </div>
      <p>{description}</p>
    </div>
  );
}
