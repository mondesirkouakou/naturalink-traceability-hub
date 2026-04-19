-- Corrige la fonction user_role() qui ne lisait pas correctement
-- les claims JWT imbriqués (user_metadata.role).
-- auth.jwt() est la méthode correcte dans Supabase pour accéder au JWT courant.

CREATE OR REPLACE FUNCTION public.user_role()
RETURNS text
LANGUAGE sql SECURITY DEFINER SET search_path = public
AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata'  ->> 'role'),
    (auth.jwt() -> 'user_metadata' ->> 'role'),
    'Producteur'
  );
$$;
