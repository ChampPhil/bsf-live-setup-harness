"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { sendInvoiceEmail } from "@/lib/email";
import { clearDispute, getInvoice, logEmail, markSent, setDispute, setInvoiceNote } from "@/lib/invoice-repo";
import { disputeReason } from "@/lib/invoices";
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

/** Flag a sent invoice as disputed, with a reason of 1 to 200 characters. */
export async function disputeInvoice(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(form.get("id"));
  const reason = disputeReason(form.get("reason"));
  if (reason === null) redirect(`/invoices/${id}?dispute_error=1`);
  if (!(await setDispute(user.orgId, id, reason))) throw new Error("invoice cannot be disputed");
  redirect(`/invoices/${id}`);
}

/** Remove the dispute flag and reason from an invoice. */
export async function clearInvoiceDispute(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(form.get("id"));
  if (!(await clearDispute(user.orgId, id))) throw new Error("invoice is not disputed");
  redirect(`/invoices/${id}`);
}

/** Save the internal note of an invoice, overwriting the old one. Empty clears it. */
export async function saveInvoiceNote(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(form.get("id"));
  const raw = form.get("note");
  if (typeof raw !== "string") throw new Error("note is missing");
  const note = raw.trim();
  if (note.length > NOTE_MAX) throw new Error("note is longer than 500 characters");
  if (!(await setInvoiceNote(user.orgId, id, note))) throw new Error("invoice not found");
  redirect(`/invoices/${id}?noted=1`);
}
