import "./section-counter.css";

export default function SectionCounter({ count, label }: { count: number; label: string }) {
  return <p className="section-counter">
    <strong>{String(count).padStart(2, "0")}</strong>
    <span>{label}</span>
  </p>;
}
