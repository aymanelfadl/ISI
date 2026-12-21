-- The mobile drawing takes four labels, the default in the label-count check.
alter table public.module_lessons
  drop constraint module_lessons_diagram_key_check,
  add constraint module_lessons_diagram_key_check check (diagram_key in (
    'steps','regression','maths','neural','database','pixels','cloud','distributed',
    'security','routing','microservices','modelling','fullStack','semanticWeb',
    'structures','python','artificialIntelligence','agents','mobile'
  ));

-- The application and neural network lessons share the same three-layer drawing.
insert into public.module_lessons (module_id, diagram_key, heading, definition, labels, published)
select m.id, l.diagram, l.heading, l.definition, l.labels::jsonb, true
from public.modules m
join (values
  ('Développement Mobile', 'mobile',
   'Du geste à l’écran',
   'Quand on touche le bouton +, l’application augmente le compteur de 1. L’écran affiche alors la nouvelle valeur.',
   '["0", "Appui sur +", "n ← n + 1", "1"]'),
  ('Techniques et outils pour la réalisation des logiciels', 'artificialIntelligence',
   'Les couches d’une application',
   'Le génie logiciel rassemble les méthodes et les outils utilisés pour concevoir, développer, tester et maintenir une application en équipe.',
   '["Interface", "Logique métier", "Données"]'),
  ('Ingénierie dirigée par les modèles', 'modelling',
   'Du concept au modèle',
   'Cette approche décrit un logiciel à l’aide de modèles qui servent à concevoir, vérifier et générer une partie de son code.',
   '["« Un étudiant suit un cours. »", "Étudiant", "nom", "Cours", "titre", "suit"]')
) as l(name, diagram, heading, definition, labels) on l.name = m.name
where m.semester_id = 3 and m.track_code = 'gl'
on conflict (module_id) do nothing;
