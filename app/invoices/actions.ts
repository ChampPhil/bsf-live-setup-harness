"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { sendInvoiceEmail } from "@/lib/email";
import { getInvoice, logEmail, markSent, setInvoiceNote } from "@/lib/invoice-repo";
import { createCheckout } from "@/lib/stripe";

const NOTE_MAX = 500;

/** Mark a draft as sent and email it to the customer. */
export async function sendInvoice(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(form.get("id"));
  const invoice = await getInvoice(user.orgId, id);
  if (invoice === null) throw new Error("invoice not found");
  if (!(await markSent(user.orgId, id))) throw new Error(`invoice ${invoice.number} is not a draft`);
  const email = await sendInvoiceEmail(invoice);
  await logEmail(id, email.recipient, email.subject, email.transport);
  redirect(`/invoices/${id}?sent=1`);
}

/** Send the customer to a Stripe checkout for this invoice. */
export async function payInvoice(form: FormData): Promise<void> {
  const user = await requireUser();
  const invoice = await getInvoice(user.orgId, Number(form.get("id")));
  if (invoice === null) throw new Error("invoice not found");
  const url = await createCheckout(invoice, process.env.NEXTAUTH_URL ?? "http://localhost:3000");
  redirect(url);
}

/** Save the internal note of an invoice (staff only; the org comes from the session). */
export async function saveInvoiceNote(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(form.get("id"));
  const raw = form.get("note");
  if (typeof raw !== "string") throw new Error("note is missing");
  const note = raw.trim();
  if (note.length > NOTE_MAX) throw new Error(`note is longer than ${NOTE_MAX} characters`);
  if (!(await setInvoiceNote(user.orgId, id, note))) throw new Error("invoice not found");
  redirect(`/invoices/${id}?noted=1`);
}
