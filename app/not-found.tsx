import { indexable, launchConcept } from "@/lib/business";
import { Button, CallLink, Shell } from "./site";

export default function NotFound() {
  const concept = indexable ? launchConcept : "classic";
  return (
    <Shell concept={concept} page="home">
      <section className="inner-hero">
        <div className="wrap">
          <p className="kicker">Page not found</p>
          <h1>Let’s get you to the right place.</h1>
          <p>Return home or call the Albany shop for help.</p>
          <div className="actions">
            <Button page="home" concept={concept}>
              Back to Home
            </Button>
            <CallLink />
          </div>
        </div>
      </section>
    </Shell>
  );
}
