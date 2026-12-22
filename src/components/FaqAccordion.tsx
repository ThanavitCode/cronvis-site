import { ChevronDown } from "lucide-react";

export interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  return (
    <div className="divide-y divide-rule border-y border-rule">
      {items.map((item, idx) => (
        <details
          key={item.question}
          open={idx === 0}
          className="group cv-details-smooth py-4 sm:py-5"
        >
          <summary className="flex w-full cursor-pointer list-none items-center justify-between gap-4 rounded-sm py-0.5 text-left font-sans text-sm font-medium text-ink transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 sm:text-base [&::-webkit-details-marker]:hidden motion-reduce:transition-none">
            <span>{item.question}</span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-180 group-open:text-accent motion-reduce:transition-none"
              aria-hidden="true"
            />
          </summary>
          <div className="mt-2.5 pr-8 text-sm leading-relaxed text-ink-secondary">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}
