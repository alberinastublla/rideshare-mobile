import { sql } from "@/lib/db";
import { profiliIm } from "@/lib/lejet";

export const dynamic = "force-dynamic";

function pergjigje(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" }
  });
}

export async function GET() {
  try {
    const p = await profiliIm();

    if (!p) {
      return pergjigje({ error: "Hyr ne llogari" }, 401);
    }

    const rows = await sql`
      SELECT
        n.id::text,
        n.kerkesa_id::text,
        k.udhetimi_id,
        n.lloji,
        n.created_at,
        n.read_at,
        s.emri AS shoferi,
        CASE WHEN n.lloji = 'kerkese_e_re' THEN a.emri END AS udhetari
      FROM njoftimet n
      JOIN kerkesat k ON k.id = n.kerkesa_id
      JOIN udhetimet u ON u.id = k.udhetimi_id
      LEFT JOIN profilet s ON s.github_id = u.shofer_id
      LEFT JOIN profilet a ON a.github_id = k.udhetari_id
      WHERE n.marresi_id = ${p.id}
        AND (
          (n.lloji = 'e_pranuar' AND k.udhetari_id = ${p.id})
          OR (n.lloji = 'kerkese_e_re' AND u.shofer_id = ${p.id}
              AND ${p.roli} = 'shofer' AND k.statusi = 'ne_pritje')
        )
      ORDER BY n.created_at DESC, n.id DESC
    `;

    return pergjigje({
      njoftimet: rows,
      palexuar: rows.filter(n => !n.read_at).length
    });

  } catch {
    return pergjigje({ error: "Gabim ne server" }, 503);
  }
}

export async function POST(request: Request) {
  try {
    const p = await profiliIm();

    if (!p) {
      return pergjigje({ error: "Hyr ne llogari" }, 401);
    }

    const body = await request.json();
    const id = String(body.id ?? "");

    if (!/^\d+$/.test(id)) {
      return pergjigje({ error: "ID e pavlefshme" }, 400);
    }

    const rows = await sql`
      UPDATE njoftimet n
      SET read_at = COALESCE(n.read_at, NOW())
      FROM kerkesat k, udhetimet u
      WHERE n.id = ${id}::bigint
        AND n.marresi_id = ${p.id}
        AND k.id = n.kerkesa_id
        AND (
          (n.lloji = 'e_pranuar' AND k.udhetari_id = ${p.id})
          OR (n.lloji = 'kerkese_e_re' AND u.shofer_id = ${p.id}
              AND ${p.roli} = 'shofer' AND k.statusi = 'ne_pritje')
        )
        AND u.id = k.udhetimi_id
      RETURNING
        n.id::text,
        n.kerkesa_id::text,
        n.read_at,
        k.statusi,
        u.id AS udhetimi_id,
        u.nisja,
        u.destinacioni,
        u.ora,
        u.vende
    `;

    if (!rows.length) {
      return pergjigje({ error: "Nuk ke leje" }, 403);
    }

    return pergjigje(rows[0]);

  } catch {
    return pergjigje({ error: "Ruajtja deshtoi" }, 503);
  }
}
