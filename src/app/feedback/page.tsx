import { FeedbackForm } from "@/components/feedback/FeedbackForm";
import { TestimonialCard } from "@/components/feedback/TestimonialCard";
import { getApprovedTestimonials } from "@/lib/feedback";

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string | string[] }>;
}) {
  const { invite } = await searchParams;
  const testimonials = await getApprovedTestimonials();

  return (
    <div className="mx-auto w-full max-w-[90rem] px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <header className="max-w-3xl">
        <h1 className="display-wide text-4xl sm:text-5xl lg:text-6xl">What people say</h1>
        <p className="mt-5 max-w-[52ch] font-serif text-xl leading-relaxed text-muted-foreground">
          Reviews from supervisors, teammates and clients I have worked with. Every review is written by
          the person named and checked by me before it goes live.
        </p>
      </header>

      <section aria-label="Reviews" className="mt-14">
        {testimonials.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {testimonials.map((t) => (
              <TestimonialCard key={t.id} t={t} />
            ))}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed border-border p-8 font-serif text-lg text-muted-foreground">
            No reviews published yet. If we have worked together, you can be the first.
          </p>
        )}
      </section>

      <section id="leave-a-review" className="mt-24 grid scroll-mt-24 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="display-wide text-3xl sm:text-4xl">Worked with me?</h2>
          <p className="mt-4 font-serif text-lg leading-relaxed text-muted-foreground">
            I would be grateful for a few honest words about our work together. Your email stays private and
            is only used if I need to confirm the review is yours.
          </p>
        </div>
        <div className="lg:col-span-8">
          <FeedbackForm invite={typeof invite === "string" ? invite : undefined} />
        </div>
      </section>
    </div>
  );
}
