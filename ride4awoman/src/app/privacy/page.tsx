import { CONTACT } from "@/lib/contact";
import { SiteShell, PageHeader } from "@/components/site/SiteShell";

export const metadata = { title: "Privacy notice" };

export default function Privacy() {
  return (
    <SiteShell hero={<PageHeader eyebrow="Privacy" title="How we handle your information" />}>
      <section className="mx-auto max-w-3xl space-y-8 px-5 py-16 text-ink-soft sm:px-8 sm:py-20">
        <div><h2 className="text-2xl font-semibold text-ink">Feedback you submit</h2><p className="mt-2">Our feedback forms collect your ratings and comments. Your name, phone number, email and date of visit are all optional. If you leave them out, your feedback is stored anonymously. If you provide them, we store them with your feedback so the management team can respond to you.</p></div>
        <div><h2 className="text-2xl font-semibold text-ink">Who can see it</h2><p className="mt-2">Only authorised Ride 4 a Woman administrators can read individual responses. Your name and contact details are never shown on the public website or in public statistics.</p></div>
        <div><h2 className="text-2xl font-semibold text-ink">Support chat</h2><p className="mt-2">Messages typed into the support chat are processed by an AI service (Hugging Face) to produce an answer and are stored for up to 90 days to help us improve support. Please do not share passwords or payment details in the chat.</p></div>
        <div><h2 className="text-2xl font-semibold text-ink">Summaries</h2><p className="mt-2">Management may use AI to summarise feedback comments. Names and contact details are not included in what is sent to the AI service.</p></div>
        <div><h2 className="text-2xl font-semibold text-ink">Your choices</h2><p className="mt-2">You can ask us to see, correct or delete feedback you submitted with your details by contacting us at <a className="underline" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> and quoting the reference shown after you submit.</p></div>
        <p className="text-sm text-ink-mute">This notice should be reviewed by the business owner against applicable Ugandan data protection requirements before launch.</p>
      </section>
    </SiteShell>
  );
}