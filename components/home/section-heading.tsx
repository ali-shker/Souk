import { ArrowRight } from "lucide-react";
import Link from "next/link";

type SectionHeadingProps = {
  id: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
};

export function SectionHeading({ id, title, description, action }: SectionHeadingProps) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 md:mb-8">
      <div className="space-y-1">
        <h2 id={id} className="text-2xl leading-tight font-medium md:text-[2rem]">
          {title}
        </h2>
        {description && <p className="text-sm text-muted-foreground md:text-base">{description}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="inline-flex items-center gap-1 rounded-sm text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {action.label}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
