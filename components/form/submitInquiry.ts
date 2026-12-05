"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";

type Result = { ok: boolean; message: string } | null;

export async function submitInquiry(_previous: Result, form: FormData): Promise<Result> {
  const read = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value.trim() : "";
  };
  const type = read("inquiryType");
  const name = read("fullName");
  const email = read("email");
  const phone = read("phone");
  const message = read("message");
  const topic = read("topic");
  const reference = read("orderReference");
  const city = read("city");
  const business = read("businessName");
  const interest = read("interest");
  const partnership = type === "partnership";
  if ((type !== "contact" && !partnership) || !name || name.length > 100 || email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || phone.length > 30 || message.length > 2000) {
    return { ok: false, message: "Check your name, email, phone, and message, then try again." };
  }
  if (partnership
    ? !["dealership", "business-supply", "other"].includes(interest) || !city || city.length > 100 || business.length > 150
    : !["order", "delivery", "product", "branch", "other"].includes(topic) || reference.length > 50 || !message) {
    return { ok: false, message: "Complete the required inquiry details before submitting." };
  }
  try {
    await db.execute(
      `INSERT INTO inquiries (inquiry_type, full_name, email, phone_number, message, topic, order_reference, city, business_name, partnership_interest)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [partnership ? "PARTNERSHIP" : "CONTACT", name, email, phone, message || null, partnership ? null : topic,
        partnership ? null : reference || null, partnership ? city : null, partnership ? business || null : null, partnership ? interest : null],
    );
  } catch {
    return { ok: false, message: "Your inquiry could not be sent. Please try again." };
  }
  revalidatePath("/admin/inquiries");
  revalidatePath("/admin/dashboard");
  return { ok: true, message: "Your inquiry was sent to Argon LPG." };
}
