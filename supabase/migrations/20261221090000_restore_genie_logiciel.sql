-- The existing three-layer drawing uses the same geometry for both lessons.
update public.module_lessons l
set heading = 'Les couches d’une application',
    definition = 'Le génie logiciel rassemble les méthodes et les outils utilisés pour concevoir, développer, tester et maintenir une application en équipe.',
    labels = '["Interface","Logique métier","Données"]'::jsonb
from public.modules m
join public.teachers t on t.id = m.teacher_id
where l.module_id = m.id
  and m.semester_id = 1 and m.track_code is null
  and m.name = 'Intelligence artificielle' and t.name = 'Pr. MADRANE NABIL'
  and l.diagram_key = 'artificialIntelligence'
  and (l.heading, l.definition) = ('Les couches d’un réseau de neurones', 'L’intelligence artificielle étudie les méthodes qui permettent aux machines de raisonner, d’apprendre et de prendre des décisions.')
  and l.labels = '["Sortie","Couche cachée","Entrée"]'::jsonb;
