import { appName } from "@/lib/brand";

export default function Home() {
  return (
    <section>
      <h1>{appName()}: invoices that get paid</h1>
      <p>Get paid faster, with less chasing.</p>
      <p>
        <a href="/login">Sign in</a>
      </p>
    </section>
  );
}
