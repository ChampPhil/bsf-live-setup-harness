import { appName, footerText } from "@/lib/brand";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <section>
      <h1>{appName()}: invoices that get paid</h1>
      <p>Send invoices, take card payments through Stripe, and see what is still owed at a glance.</p>
      <p>
        <a href="/login">Sign in</a>
      </p>
      <footer>{footerText(appName(), new Date())}</footer>
    </section>
  );
}
