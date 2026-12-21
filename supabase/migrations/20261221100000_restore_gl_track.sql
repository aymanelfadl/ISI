with added as (
  insert into public.tracks (code, name, icon)
  values ('gl', 'Génie Logiciel', 'code-block')
  on conflict (code) do nothing
  returning code
)
insert into public.modules (semester_id, track_code, position, name, external_instructor, icon, published)
select 3, added.code, m.position, m.name, m.prof, m.icon, true
from added cross join (values
  (0, 'Développement Mobile', 'Pr. KASMI', 'device-mobile'),
  (1, 'Techniques et outils pour la réalisation des logiciels', 'Pr. MADRANE', 'wrench'),
  (2, 'Ingénierie dirigée par les modèles', 'Pr. BENABDELLAH', 'blueprint'),
  (3, 'Développement J2EE', 'Pr. CHBIHI', 'coffee')
) as m(position, name, prof, icon);
