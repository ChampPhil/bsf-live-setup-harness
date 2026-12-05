"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { sendInvoiceEmail } from "@/lib/email";
import { clearDispute, getInvoice, logEmail, markDisputed, markSent } from "@/lib/invoice-repo";
import { canPay, parseDisputeReason } from "@/lib/invoices";
import { createCheckout } from "@/lib/stripe";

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

/** Mark a sent invoice as disputed, with the reason typed into the form. */
export async function disputeInvoice(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(form.get("id"));
  const invoice = await getInvoice(user.orgId, id);
  if (invoice === null) throw new Error("invoice not found");
  const reason = parseDisputeReason(form.get("reason"));
  if (reason === null) throw new Error("a dispute reason of 1 to 200 characters is required");
  if (!(await markDisputed(user.orgId, id, reason))) throw new Error(`invoice ${invoice.number} cannot be disputed`);
  redirect(`/invoices/${id}`);
}

/** Clear the dispute on an invoice. */
export async function clearInvoiceDispute(form: FormData): Promise<void> {
  const user = await requireUser();
  const id = Number(form.get("id"));
  const invoice = await getInvoice(user.orgId, id);
  if (invoice === null) throw new Error("invoice not found");
  if (!(await clearDispute(user.orgId, id))) throw new Error(`invoice ${invoice.number} is not disputed`);
  redirect(`/invoices/${id}`);
}

/** Send the customer to a Stripe checkout for this invoice. */
export async function payInvoice(form: FormData): Promise<void> {
  const user = await requireUser();
  const invoice = await getInvoice(user.orgId, Number(form.get("id")));
  if (invoice === null) throw new Error("invoice not found");
  if (!canPay(invoice)) throw new Error(`invoice ${invoice.number} cannot be paid`);
  const url = await createCheckout(invoice, process.env.NEXTAUTH_URL ?? "http://localhost:3000");
  redirect(url);
}
