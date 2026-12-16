import { serializeLinkedData } from "@/lib/linked-data";

export default function LinkedData({ value }: { value: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeLinkedData(value) }} />;
}
