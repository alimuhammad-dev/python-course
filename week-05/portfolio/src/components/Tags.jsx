export default function Tags({ items }) {
  return (
    <ul className="tags" role="list">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}
