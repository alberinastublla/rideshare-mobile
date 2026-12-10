import "server-only";
import { sql } from "./db";

export async function krijoKerkese(udhetimiId: string, udhetariId: string): Promise<boolean> {
  const rows = await sql`
    INSERT INTO public.kerkesat (udhetimi_id, udhetari_id, statusi)
    SELECT u.id, p.github_id, 'ne_pritje'
    FROM public.udhetimet u
    JOIN public.profilet p ON p.github_id = ${udhetariId} AND p.roli = 'udhetar'
    WHERE u.id = ${udhetimiId}
      AND u.vende > 0
      AND u.shofer_id IS NOT NULL
      AND u.shofer_id <> p.github_id
    ON CONFLICT (udhetimi_id, udhetari_id) DO NOTHING
    RETURNING id
  `;
  return rows.length === 1;
}

export function validoIdKerkese(vlera: unknown): string | null {
  const id = typeof vlera === "number" && Number.isSafeInteger(vlera)
    ? String(vlera)
    : vlera;

  if (typeof id !== "string" || /[^0-9]/.test(id)) return null;

  const normalizuar = id.replace(/^0+/, "");
  const maksimumi = "9223372036854775807";
  if (!normalizuar || normalizuar.length > maksimumi.length ||
    (normalizuar.length === maksimumi.length && normalizuar > maksimumi)) {
    return null;
  }

  return normalizuar;
}

export async function pranoKerkesenEPrones(
  kerkesaId: string,
  shoferId: string,
  udhetimiId: string | null = null,
): Promise<string | null> {
  const rows = await sql`
    SELECT u.id AS udhetimi_id, public.prano_kerkesen(k.id, ${shoferId}) AS pranuar
    FROM public.kerkesat k
    JOIN public.udhetimet u ON u.id = k.udhetimi_id
    WHERE k.id = ${kerkesaId}::bigint
      AND u.shofer_id = ${shoferId}
      AND (${udhetimiId}::text IS NULL OR u.id = ${udhetimiId})
  `;

  return rows[0]?.pranuar === true ? String(rows[0].udhetimi_id) : null;
}
