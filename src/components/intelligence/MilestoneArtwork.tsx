import Image from "next/image";
import type { Course, MilestoneEvent } from "@/data/milestones";
import "./milestone-artwork.css";

export default function MilestoneArtwork({ record }: { record:Course | MilestoneEvent }) {
  if (record.kind === "event" && !record.poster && !record.brands?.length) return null;
  return <div className="milestone-artwork" data-kind={record.kind} data-artwork={record.id}>
    {record.kind === "event" && record.poster && <div className="milestone-artwork-poster">
      <Image src={record.poster} alt="" width={record.id === "green-ai-hackathon" ? 800 : 1200}
        height={record.id === "green-ai-hackathon" ? 1200 : 720} unoptimized />
    </div>}
    {record.brands && <ul className="milestone-logos">
      {record.brands.map(brand => <li key={brand.name}>
        {brand.logo ? <Image src={brand.logo} alt={brand.name} width={150} height={56} unoptimized /> : <span>{brand.name}</span>}
      </li>)}
    </ul>}
  </div>;
}
