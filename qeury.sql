-- מוסיף עמודות חסרות לטבלה הקיימת בלי למחוק נתונים.
-- נעצר אם public.items חסרה או אינה טבלה.
DO $$
DECLARE
  relation_kind text;
BEGIN
  SELECT c.relkind::text
  INTO relation_kind
  FROM pg_class AS c
  JOIN pg_namespace AS n ON n.oid = c.relnamespace
  WHERE n.nspname = 'public'
    AND c.relname = 'items';

  IF relation_kind IS NULL THEN
    RAISE EXCEPTION 'Table public.items was not found.';
  END IF;

  IF relation_kind NOT IN ('r', 'p') THEN
    RAISE EXCEPTION 'public.items is not a table; migration stopped.';
  END IF;

  ALTER TABLE public.items
    ADD COLUMN IF NOT EXISTS bought boolean NOT NULL DEFAULT false,
    ADD COLUMN IF NOT EXISTS quantity numeric NOT NULL DEFAULT 1,
    ADD COLUMN IF NOT EXISTS added_by text NOT NULL DEFAULT '';
END
$$;