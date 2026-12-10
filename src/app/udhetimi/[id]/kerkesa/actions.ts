"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { profiliIm } from "@/lib/lejet";
import { krijoKerkese } from "../../../../lib/kerkesat";

export async function dergoKerkesen(formData: FormData) {
  const profili = await profiliIm();
  const id = formData.get("udhetimi_id");
  if (typeof id !== "string" || !id) redirect("/");

  if (profili?.roli === "udhetar" && await krijoKerkese(id, profili.id)) {
    revalidatePath("/panel");
  }

  redirect(`/udhetimi/${encodeURIComponent(id)}/sinkronizim`);
}
