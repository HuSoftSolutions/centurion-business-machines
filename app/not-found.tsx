import { Button, CallLink, Shell } from "./site";

export default function NotFound() {
  return (
    <Shell>
      <section className="inner-hero">
        <div className="wrap">
          <p className="kicker">Page not found</p>
          <h1>Let’s get you to the right place.</h1>
          <p>Return home or call the Albany shop for help.</p>
          <div className="actions">
            <Button page="home">Back to Home</Button>
            <CallLink />
          </div>
        </div>
      </section>
    </Shell>
  );
}
