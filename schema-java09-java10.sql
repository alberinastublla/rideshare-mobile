-- Zbato pas schema-java05.sql dhe para schema-java11.sql.
CREATE TABLE IF NOT EXISTS public.preferuarat (
  id BIGSERIAL PRIMARY KEY,
  perdoruesi_id TEXT NOT NULL,
  udhetimi_id TEXT NOT NULL REFERENCES public.udhetimet(id) ON DELETE CASCADE,
  krijuar_me TIMESTAMPTZ DEFAULT now(),
  UNIQUE (perdoruesi_id, udhetimi_id)
);

CREATE TABLE IF NOT EXISTS public.kerkesat (
  id BIGSERIAL PRIMARY KEY,
  udhetimi_id TEXT NOT NULL REFERENCES public.udhetimet(id),
  udhetari_id TEXT NOT NULL,
  statusi TEXT NOT NULL DEFAULT 'ne_pritje'
    CHECK (statusi IN ('ne_pritje', 'e_pranuar')),
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (udhetimi_id, udhetari_id)
);
