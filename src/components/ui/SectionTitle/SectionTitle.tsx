interface SectionTitleProps {
  title: string;
}

export function SectionTitle({ title }: SectionTitleProps) {
  return (
    <div>
      <h2 className="font-display text-3xl md:text-4xl mb-2 italic uppercase">
        {title}
      </h2>

      <div className="h-1 w-24 bg-primary" />
    </div>
  );
}