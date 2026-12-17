import "server-only";
import { sql } from "./db";

export async function krijoKerkese(udhetimiId: string, udhetariId: string): Promise<boolean> {
  const rows = await sql`
    WITH udhetimi AS (
      SELECT u.id, u.shofer_id
      FROM public.udhetimet u
      JOIN public.profilet s ON s.github_id = u.shofer_id AND s.roli = 'shofer'
      JOIN public.profilet p ON p.github_id = ${udhetariId} AND p.roli = 'udhetar'
      WHERE u.id = ${udhetimiId} AND u.vende > 0
        AND s.github_id ~ '^[0-9]+$' AND s.github_id <> p.github_id
      FOR UPDATE OF u
    ), kerkesa AS (
      INSERT INTO public.kerkesat (udhetimi_id, udhetari_id, statusi)
      SELECT id, ${udhetariId}, 'ne_pritje' FROM udhetimi
      ON CONFLICT (udhetimi_id, udhetari_id) DO NOTHING
      RETURNING id, udhetimi_id
    )
    INSERT INTO public.njoftimet (kerkesa_id, marresi_id, lloji)
    SELECT k.id, u.shofer_id, 'kerkese_e_re'
    FROM kerkesa k JOIN udhetimi u ON u.id = k.udhetimi_id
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
