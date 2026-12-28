import { GoldDivider } from "@/components/ui/GoldDivider";
import { SectionLabel } from "@/components/ui/SectionLabel";

/** The centred title at the top of every inner page. */
export function PageHeading({ label, title, children }: { label: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="text-center mb-16">
      <SectionLabel>{label}</SectionLabel>
      <h1 className="text-4xl font-bold uppercase tracking-wider text-white">{title}</h1>
      <GoldDivider variant="diamond" className="max-w-md mx-auto" />
      {children}
    </div>
  );
}
