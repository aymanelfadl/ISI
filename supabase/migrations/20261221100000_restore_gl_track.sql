with added as (
  insert into public.tracks (code, name, icon)
  values ('gl', 'Génie Logiciel', 'code-block')
  on conflict (code) do nothing
  returning code
)
insert into public.modules (semester_id, track_code, position, name, teacher_id, external_instructor, icon, published)
select 3, added.code, m.position, m.name, t.id, case when t.id is null then m.prof end, m.icon, true
from added cross join (values
  (0, 'Développement Mobile', 'Pr. KASMI', 'device-mobile', 'Pr. EL KASMI ALAOUI MOULAY SEDDIQ'),
  (1, 'Techniques et outils pour la réalisation des logiciels', 'Pr. MADRANE', 'wrench', 'Pr. MADRANE NABIL'),
  (2, 'Ingénierie dirigée par les modèles', 'Pr. BENABDELLAH', 'blueprint', 'Pr. BENABDELLAH CHAOUNI SAMIA')
) as m(position, name, prof, icon, teacher_name)
left join public.teachers t on t.name = m.teacher_name;
