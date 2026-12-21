-- Development only. Historical display copy from fe1140e and 7785f07.
-- Default is a dry run. Review the result sets before committing on a local copy.
begin;
set local standard_conforming_strings = on;

create temporary table recovery_log (area text, changed integer) on commit drop;

with added as (
  insert into public.site_pages
    (key,browser_title,nav_label,nav_icon,heading,intro,next_page_key,next_heading,next_detail)
  values
    ('home','Master ISI | Faculté des Sciences Aïn Chock','Accueil','house','Master ISI',null,null,null,null),
    ('programme','Programme | Master ISI','Programme','books','Le programme','Choisissez un semestre',
      'admission','Admission','Conditions d’accès et pièces à préparer'),
    ('admission','Admission | Master ISI','Admission','clipboard-text','Admission','Préparez votre candidature',
      'contact','Nous contacter','Le secrétariat répond à vos questions.'),
    ('enseignants','Enseignants | Master ISI','Enseignants','chalkboard-teacher','Enseignants','Découvrez vos enseignants',
      'programme','Le programme','Explorer les enseignements par semestre'),
    ('promotions','Promotions | Master ISI','Promotions','users-three','Promotions',null,
      'alumni','Alumni','Les parcours de nos diplômés'),
    ('actualites','Actualités | Master ISI','Actualités','newspaper','Actualités','À la une du Master ISI','admission','Admission','Consulter les conditions d’accès'),
    ('alumni','Alumni | Master ISI','Alumni','graduation-cap','Alumni','Découvrez leurs parcours',
      'promotions','Les promotions','Retrouver une promotion du Master ISI'),
    ('contact','Contact | Master ISI','Contact','envelope','Contact','Écrivez-nous ou appelez-nous',null,null,null)
  on conflict (key) do nothing returning key
)
insert into recovery_log select 'pages',count(*) from added;

with added as (
  insert into public.site_links (key,label,short_label,url) values
    ('student_portal','Espace étudiant',null,'https://www.fsac-scholar.me/'),
    ('university','Site de l’université','UH2C','https://www.univh2c.ma/'),
    ('linkedin','LinkedIn',null,'https://www.linkedin.com/company/master-isi-fsac/'),
    ('credit','aelfadl',null,'https://aymanelfadl.github.io/MaCave/')
  on conflict (key) do nothing returning key
)
insert into recovery_log select 'links',count(*) from added;

-- These are metadata references. Objects must be uploaded separately via Storage.
create temporary table recovery_media(path text primary key,name text,mime_type text,alt_text text) on commit drop;
insert into recovery_media values
  ('assets/images/logo-fsac.png', 'logo-fsac.png', 'image/png', 'Université Hassan II, FSAC'),
  ('assets/images/logo-isi.png', 'logo-isi.png', 'image/png', 'Master ISI'),
  ('assets/images/logo-isi-white.png', 'logo-isi-white.png', 'image/png', 'Master ISI'),
  ('assets/images/faculty-entrance.png', 'faculty-entrance.png', 'image/png', 'Entrée de la Faculté des Sciences Aïn Chock'),
  ('assets/images/faculty.jpg', 'faculty.jpg', 'image/jpeg', 'Façade de la Faculté des Sciences Aïn Chock'),
  ('assets/images/campus-walkway.png', 'campus-walkway.png', 'image/png', 'Allée du campus de la FSAC'),
  ('assets/images/master-isi-cover.webp', 'master-isi-cover.webp', 'image/webp', 'Carnet de route du Master ISI, FSAC. De la curiosité à votre futur métier.'),
  ('assets/images/notebook/al-khwarizmi.webp', 'al-khwarizmi.webp', 'image/webp', 'Al-Khwarizmi'),
  ('assets/images/notebook/al-kindi.webp', 'al-kindi.webp', 'image/webp', 'Al-Kindi'),
  ('assets/images/notebook/alan-turing.webp', 'alan-turing.webp', 'image/webp', 'Alan Turing'),
  ('assets/images/notebook/claude-shannon.webp', 'claude-shannon.webp', 'image/webp', 'Claude Shannon'),
  ('assets/images/notebook/linus-torvalds.webp', 'linus-torvalds.webp', 'image/webp', 'Linus Torvalds');

with added as (
  insert into public.assets(path,name,mime_type,alt_text)
  select path,name,mime_type,alt_text from recovery_media
  on conflict (path) do nothing returning id
)
insert into recovery_log select 'asset metadata',count(*) from added;

with slots(key,heading,eyebrow,body,image,cta,destination,secondary,second_page,details) as (values
  ('site.identity','Master ISI',null,null,null,null,null,null,null,
    '{"faculty":"Faculté des Sciences Aïn Chock","university":"Université Hassan II de Casablanca","faculty_short":"FSAC","university_short":"UH2C","legal":"© Master ISI / FSAC","credit":"Made with ❤️ by"}'),
  ('site.faculty_logo',null,null,null,'logo-fsac.png',null,null,null,null,'{}'),
  ('site.master_logo',null,null,null,'logo-isi.png',null,null,null,null,'{}'),
  ('site.footer_logo',null,null,null,'logo-isi-white.png',null,null,null,null,'{}'),
  ('home.hero','Master ISI','Bienvenue dans votre prochain chapitre.',
    'Un lieu pour apprendre, expérimenter et construire ensemble les technologies de demain.',null,
    'Explorer le programme','programme','Admission','admission',
    '{"degree":"Ingénierie des Systèmes Intelligents","discover":"Découvrir"}'),
  ('home.notebook','Carnet de route',null,'De la curiosité à votre futur métier.','master-isi-cover.webp',null,null,null,null,
    '{"invitation":"Et si votre histoire commençait ici ?","credits_label":"Portraits et citations","credits_intro":"Les portraits ont été convertis en WebP. Le carnet les recadre et leur donne une teinte sépia. Les deux premiers sont des représentations artistiques."}'),
  ('home.programme','Le programme','Que souhaitez-vous approfondir ?',
    'Le Master ISI vous propose une formation qui associe connaissances théoriques, pratique et recherche. À travers des projets collaboratifs et des enseignements spécialisés, développez vos compétences dans les domaines du cloud, des réseaux, de la sécurité et de la science des données.',
    null,'Voir le programme','programme',null,null,'{}'),
  ('home.faculty','Enseignants',null,
    'En alliant rigueur académique et immersion professionnelle, nous offrons à nos étudiants les clés de la réussite dans un monde en pleine mutation numérique.',
    'faculty-entrance.png','Rencontrer les enseignants','enseignants',null,null,'{}'),
  ('home.admission','Admission',null,'Vérifiez les prérequis du Master ISI et les pièces à préparer pour votre candidature.',
    'faculty-entrance.png','Conditions d’accès','admission','Contact','contact','{}'),
  ('home.news','Actualités',null,null,null,'Toutes les actualités','actualites',null,null,'{}'),
  ('home.reviews','Après le master','Paroles d’alumni',null,null,'Découvrir les alumni','alumni',null,null,'{}'),
  ('home.partners','Où travaillent nos lauréats ?',null,null,null,null,null,null,null,'{}'),
  ('programme.facts','Le master en bref',null,null,null,null,null,null,null,'{}'),
  ('programme.common','Modules communs',null,'Choisissez un parcours en complément des modules communs.',null,null,null,null,null,'{}'),
  ('programme.careers','Débouchés',null,null,null,null,null,null,null,'{}'),
  ('admission.eligibility','Conditions d’accès',null,null,null,null,null,null,null,'{}'),
  ('admission.documents','Dossier',null,null,null,null,null,null,null,'{}'),
  ('admission.selection','Sélection',null,null,null,null,null,null,null,'{}'),
  ('admission.faq','Questions fréquentes',null,null,null,null,null,null,null,'{}'),
  ('news.list','À lire aussi',null,null,null,null,null,null,null,
    '{"read":"Lire l’article","next":"Article suivant","back":"Toutes les actualités"}'),
  ('news.archive_notice','Cette campagne est terminée.',null,null,null,'Consulter la page Admission','admission',null,null,'{}'),
  ('alumni.feature',null,null,null,'campus-walkway.png',null,null,null,null,'{}'),
  ('promotions.shelf','Promotions',null,'بغيتي تكون معانا فكتاب ديال',null,null,null,null,null,
    '{"emphasis":"الپرومو الجاية؟","future_start_year":"2026"}'),
  ('promotions.cover','Album de promotion',null,null,null,null,null,null,null,'{"volume_prefix":"TOME"}'),
  ('contact.campus','Secrétariat',null,null,'faculty.jpg',null,null,null,null,
    '{"email":"E-mail","phone":"Téléphone","address":"Adresse","directions":"Itinéraire","map":"Voir sur la carte"}'),
  ('contact.hours','Horaires d’ouverture',null,null,null,null,null,null,null,
    '{"week":"Lundi au jeudi","friday":"Vendredi","weekend":"Samedi et dimanche"}')
), added as (
  insert into public.site_sections(key,page_key,heading,eyebrow,body,image_id,speaker_id,
    primary_label,primary_page_key,secondary_label,secondary_page_key,details)
  select s.key,case split_part(s.key,'.',1) when 'site' then null when 'news' then 'actualites'
    else split_part(s.key,'.',1) end,s.heading,s.eyebrow,s.body,a.id,
    case when s.key = 'home.faculty' then
      (select id from public.teachers where published and coordinator and name = 'Pr. ERRAIS MOHAMMED') end,
    s.cta,s.destination,s.secondary,s.second_page,s.details::jsonb
  from slots s left join public.assets a on a.path = 'assets/images/' || s.image
  on conflict (key) do nothing returning key
)
insert into recovery_log select 'sections',count(*) from added;

with entries(key,name,caption,contribution,language,signature,lines,source_url,credit,path,
             portrait_credit,portrait_url,license_label,license_url,diagram_key,position) as (values
  ('al-khwarizmi', 'Al-Khwarizmi', 'Algorithmes et algèbre', 'كتاب الجبر والمقابلة', 'ar', 'الخوارزمي', '["إيضاح ما كان مستبهمًا","وتسهيل ما كان","مستوعرًا"]', 'https://docs.bsimr.com/pdfs/secondaire2s/AR-6AS-M.pdf#page=38', 'Préface du traité d’algèbre · extrait', 'assets/images/notebook/al-khwarizmi.webp', 'Portrait imaginé, détail d’un timbre soviétique.', 'https://commons.wikimedia.org/wiki/File:Mu%E1%B8%A5ammad_ibn_M%C5%ABs%C4%81_al-Khw%C4%81rizm%C4%AB.png', 'Domaine public.', null, 'weave', 0),
  ('al-kindi', 'Al-Kindi', 'Cryptanalyse', 'تحليل تكرار الحروف', 'ar', 'الكندي', '["وينبغي لنا أن لا نستحي","من استحسان الحق،","واقتناء الحق","من أين أتى"]', 'https://ar.wikisource.org/wiki/الكندي_-_الفلسفة_الأولى', 'Philosophie première · extrait', 'assets/images/notebook/al-kindi.webp', 'Portrait imaginé par Muntadher Saleh.', 'https://commons.wikimedia.org/wiki/File:Al-Kindi.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/', 'cube', 1),
  ('alan-turing', 'Alan Turing', 'Calculabilité', 'La machine de Turing', 'fr', 'Alan Turing', '["Nous ne pouvons","voir bien loin devant","nous, mais nous voyons","déjà beaucoup à faire."]', 'https://www.cs.toronto.edu/~frank/csc2501/Readings/R1_Turing/Turing-1950.pdf#page=29', 'Traduit de l’anglais', 'assets/images/notebook/alan-turing.webp', 'Attribué à Arthur Reginald Chaffin, vers 1928.', 'https://commons.wikimedia.org/wiki/File:Alan_Turing_Aged_16.jpg', 'Domaine public.', null, 'surface', 2),
  ('claude-shannon', 'Claude Shannon', 'Théorie de l’information', 'Le bit et la communication', 'fr', 'Claude Shannon', '["Le problème fondamental","de la communication est de","reproduire en un point,","exactement ou approximativement,","un message choisi en un autre."]', 'https://web.mit.edu/6.441/spring05/reading/shannon1948.pdf#page=1', 'Traduit de l’anglais', 'assets/images/notebook/claude-shannon.webp', 'Auteur inconnu, vers 1930.', 'https://commons.wikimedia.org/wiki/File:Claude_Shannon_c1930.png', 'Domaine public aux États-Unis.', null, 'network', 3),
  ('linus-torvalds', 'Linus Torvalds', 'Systèmes d’exploitation', 'Le noyau Linux', 'fr', 'Linus Torvalds', '["Les paroles, c’est facile.","Montrez-moi le code."]', 'https://lkml.org/lkml/2000/8/25/132', 'Traduit de l’anglais', 'assets/images/notebook/linus-torvalds.webp', 'Photographie de Krd, LinuxCon Europe, 2014.', 'https://commons.wikimedia.org/wiki/File:LinuxCon_Europe_Linus_Torvalds_05.jpg', 'CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/', 'circuit', 4)
), added as (
  insert into public.notebook_entries(key,name,caption,contribution,language,signature,quote_lines,
    source_url,credit,portrait_id,portrait_credit,portrait_url,license_label,license_url,diagram_key,position)
  select e.key,e.name,e.caption,e.contribution,e.language,e.signature,
    array(select jsonb_array_elements_text(e.lines::jsonb)),e.source_url,e.credit,a.id,
    e.portrait_credit,e.portrait_url,e.license_label,e.license_url,e.diagram_key,e.position
  from entries e join public.assets a on a.path=e.path
  on conflict (key) do nothing returning key
)
insert into recovery_log select 'notebook',count(*) from added;

-- Only correct the original seed during initial programme setup.
with updated as (
  update public.tracks set icon='chart-scatter'
  where code='sd' and name='Data Science' and icon='chart-bar'
    and not exists (select 1 from public.programme_items)
  returning code
)
insert into recovery_log select 'track icon',count(*) from updated;

with added as (
  insert into public.programme_items(key,kind,label,value,icon,position) values
  ('duration', 'fact', 'Durée', '2 ans (4 semestres)', 'calendar-check', 0),
  ('degree', 'fact', 'Diplôme', 'Master national accrédité', 'certificate', 1),
  ('capacity', 'fact', 'Capacité', '60 étudiants/an', 'student', 2),
  ('language', 'fact', 'Langue', 'Français / Anglais', 'translate', 3),
  ('security', 'career', 'Spécialiste Cybersécurité / Analyste SOC', null, 'shield-check', 0),
  ('cloud', 'career', 'Ingénieur Cloud (AWS / Azure / GCP)', null, 'cloud-check', 1),
  ('devops', 'career', 'Ingénieur DevOps / SRE', null, 'terminal-window', 2),
  ('networks', 'career', 'Administrateur Systèmes & Réseaux', null, 'network', 3)
  on conflict (key) do nothing returning key
)
insert into recovery_log select 'programme items',count(*) from added;

with updated as (
  update public.semesters s set subtitle = coalesce(s.subtitle,v.subtitle),
    description = coalesce(s.description,v.description)
  from (values (1,'Fondamentaux',null),(2,'Approfondissement',null),(3,'Spécialisation',null),
    (4,'Projet de fin d’études','Le quatrième semestre est entièrement consacré à un stage en entreprise ou à un mémoire de recherche d''une durée de 5 à 6 mois, suivi d''une soutenance devant un jury académique et professionnel.')
  ) v(id,subtitle,description)
  where s.id = v.id and (s.subtitle is null or (s.description is null and v.description is not null))
  returning s.id
)
insert into recovery_log select 'semesters',count(*) from updated;

with updated as (
  update public.contact set footer_address = E'Km 8, route d’El Jadida\nCasablanca 20100, Maroc'
  where id=1 and footer_address is null and address = 'Km 8 Route d''El Jadida, B.P 5366 Maarif, Casablanca 20100, Maroc'
  returning id
)
insert into recovery_log select 'footer address',count(*) from updated;

-- Apply a first selection only to an uncurated directory.
with updated as (
  update public.employers e set home_position = v.position
  from (values ('Oracle',0),('OCP Group',1),('Spotify',2),('DataProtect',3),('CBI',4)) v(name,position)
  where e.name = v.name and not exists (select 1 from public.employers where home_position is not null)
  returning e.id
)
insert into recovery_log select 'partners',count(*) from updated;

create temporary table recovery_stories(slug text primary key,title text,headline text,icon text,
  display_date date,date_precision text,position integer,home_position integer) on commit drop;
insert into recovery_stories values
  ('irict-2025', 'IRICT 2025 : 8e Conférence Internationale à l''Université Hassan II', 'IRICT 2025 à l’Université Hassan II', 'presentation-chart', '2025-03-01', 'month', 0, null),
  ('cyber-women-awards-2025', 'Excellence : Distinction aux Cyber Women Global Awards 2025', 'Cyber Women Global Awards à Paris', 'certificate', '2025-03-01', 'month', 1, 0),
  ('formation-ia-agentique', 'Formation Intensive : L''Ère des Agents Autonomes (IA Agentique)', 'Atelier sur l’intelligence artificielle agentique', 'robot', '2025-03-10', 'day', 2, 1),
  ('oracle-office-tour', 'Oracle Office Tour : Immersion et Networking Professionnel', 'Les étudiants du Master ISI chez Oracle Maroc', 'building-office', '2025-03-01', 'month', 3, 2),
  ('admission-2025-2026', 'Admissions 2025–2026', 'Admissions 2025–2026', 'calendar-dots', '2025-03-15', 'day', 4, null);

-- The first seed kept the text of each list item but lost its pictogram.
-- Only annotate byte-identical, uncurated bodies. Never rewrite edited markup.
create temporary table recovery_icons(slug text primary key, digest text, icons text[]) on commit drop;
insert into recovery_icons values
  ('irict-2025','cb90f0d732ed906372f7a7e99d8e0db40d2ffcea305a0b1a52655bf3a553b44d',
    array['shield-check','cube','clipboard-text','globe']),
  ('formation-ia-agentique','233b1e02f102bda9401bb874924e12261dd4163bdc2fd023fcb8177f25604b1f',
    array['users-three','brain','robot','wrench']),
  ('oracle-office-tour','83e3f41a3c7afa50736308ad933b5316c6b022c0e1898fd07790743d0419b1b5',
    array['cloud','megaphone','briefcase']);

with recursive annotated as (
  select a.id,a.body_html, i.icons,0 as n
  from public.articles a join recovery_icons i using(slug)
  join recovery_stories v on v.slug=a.slug and v.title=a.title
  where encode(sha256(convert_to(a.body_html,'UTF8')),'hex')=i.digest
    and (a.headline,a.icon,a.display_date,a.date_precision,a.position,a.home_position) is null
  union all
  select id,regexp_replace(body_html,'<li>','<li data-icon="'||icons[n+1]||'">'),icons,n+1
  from annotated where n<cardinality(icons)
), updated as (
  update public.articles a set body_html=v.body_html from annotated v
  where a.id=v.id and v.n=cardinality(v.icons) returning v.n
)
insert into recovery_log select 'list icons',coalesce(sum(n),0) from updated;

-- Restore the original lead card only for the original seed, before curation.
with updated as (
  update public.articles a set excerpt =
    'Des étudiants et chercheurs du Master ISI présentent leurs travaux sur la sécurité et les systèmes intelligents.'
  from recovery_stories v
  where a.slug = 'irict-2025' and a.slug = v.slug and a.title = v.title and a.lead
    and a.excerpt = 'Contribution majeure du Master ISI à la 8th International Conference on Reliable Information and Communication Technology.'
    and (a.headline,a.icon,a.display_date,a.date_precision,a.position,a.home_position) is null
  returning a.id
)
insert into recovery_log select 'lead excerpt',count(*) from updated;

with updated as (
  update public.articles a set headline = v.headline, icon = v.icon, display_date = v.display_date,
    date_precision = v.date_precision, position = v.position, home_position = v.home_position
  from recovery_stories v where a.slug = v.slug and a.title = v.title
    and (a.headline,a.icon,a.display_date,a.date_precision,a.position,a.home_position) is null
  returning a.id
)
insert into recovery_log select 'article presentation',count(*) from updated;

-- Match the original assignment, including the instructor. Skip ambiguous matches.
create temporary table recovery_lessons(semester integer,track text,module text,teacher text,
  short_name text,fragment text primary key,heading text,definition text,diagram text,labels jsonb) on commit drop;
insert into recovery_lessons values
  (1, null, 'Mathématiques pour l''analyse des données', 'Pr. CHERGUI BRAHIM', 'Pr. CHERGUI', 'enseignant-6-mathematiques-pour-l-analyse-des-donnees', 'La fonction carrée', 'Les fonctions, les vecteurs et les matrices permettent de représenter des données et de modéliser la façon dont une grandeur varie en fonction d’une autre.', 'maths', '["−2","2","4","y = x²"]'),
  (1, null, 'Structures de données avancées', 'Pr. EL KASMI ALAOUI MOULAY SEDDIQ', 'Pr. EL KASMI', 'enseignant-9-structures-de-donnees-avancees', 'Un arbre binaire de recherche', 'Les arbres et les graphes organisent les données pour faciliter la recherche et représenter des relations complexes.', 'structures', '["8","4","12","2","6"]'),
  (1, null, 'Développement web full stack', 'Pr. CHANYOUR TARIK', 'Pr. CHANYOUR', 'enseignant-4-developpement-web-full-stack', 'Du navigateur aux données', 'Le développement full stack couvre toute une application web, de l’interface dans le navigateur au serveur et à la base de données.', 'fullStack', '["</>","Navigateur","Serveur","Données"]'),
  (1, null, 'Intelligence artificielle', 'Pr. MADRANE NABIL', 'Pr. MADRANE', 'enseignant-12-intelligence-artificielle', 'Les couches d’une application', 'Le génie logiciel rassemble les méthodes et les outils utilisés pour concevoir, développer, tester et maintenir une application en équipe.', 'artificialIntelligence', '["Interface","Logique métier","Données"]'),
  (1, null, 'Développement avancé des bases de données', 'Pr. DEHBI RACHID', 'Pr. DEHBI', 'enseignant-8-developpement-avance-des-bases-de-donnees', 'Relier deux tables', 'La conception d’une base de données consiste à organiser les informations, à définir leurs relations et à écrire des requêtes pour les exploiter efficacement.', 'database', '["Cours","id_cours","intitulé","Inscription","id_cours","id_étudiant","1","n"]'),
  (1, null, 'Advanced Python', 'Pr. RAOUYANE BRAHIM', 'Pr. RAOUYANE', 'enseignant-14-advanced-python', 'Les générateurs en Python', 'Les générateurs produisent les valeurs à la demande, sans stocker toute la séquence en mémoire.', 'python', '["def squares():","for n in range(3):","yield n ** 2","0, 1, 4"]'),
  (2, null, 'Sécurité des systèmes d''information', 'Pr. FETJAH LAILA', 'Pr. FETJAH', 'enseignant-10-securite-des-systemes-d-information', 'Le chiffrement', 'La sécurité des systèmes d’information vise à protéger les données et les services contre les accès non autorisés, les modifications et les interruptions.', 'security', '["Bonjour","•••  ••••","Message","Chiffrement","Données chiffrées"]'),
  (2, null, 'Administration avancée des bases de données', 'Pr. DEHBI RACHID', 'Pr. DEHBI', 'enseignant-8-administration-avancee-des-bases-de-donnees', 'La restauration des données', 'Administrer une base implique de sauvegarder les données et de vérifier leur restauration.', 'steps', '["Base","Sauvegarde","Restauration"]'),
  (2, null, 'Méthodologie de recherche scientifique', 'Pr. BENABDELLAH CHAOUNI SAMIA', 'Pr. BENABDELLAH', 'enseignant-3-methodologie-de-recherche-scientifique', 'La démarche scientifique', 'Formuler une hypothèse, concevoir une expérience et interpréter les résultats.', 'steps', '["Hypothèse","Expérience","Résultats"]'),
  (2, null, 'Traitement des données massives (Big Data)', 'Pr. JAI ANDALOUSSI SAID', 'Pr. ANDALOUSSI', 'enseignant-11-traitement-des-donnees-massives-big-data', 'Le traitement distribué', 'Les données sont réparties entre plusieurs machines avant de regrouper les résultats.', 'steps', '["Données","Partitions","Résultat"]'),
  (2, null, 'Internet des objets (IoT)', 'Pr. ERRAIS MOHAMMED', 'Pr. ERRAIS', 'enseignant-16-internet-des-objets-iot', 'Du capteur au cloud', 'L’Internet des objets relie des appareils équipés de capteurs à un réseau pour recueillir, transmettre et exploiter des données.', 'cloud', '["Cloud","23°C","Capteur","23°C"]'),
  (2, null, 'Technologie web sémantique', 'Pr. CHBIHI LOUHDI MOHAMMED REDA', 'Pr. CHBIHI', 'enseignant-5-technologie-web-semantique', 'Le Web sémantique', 'Le Web sémantique décrit les données et leurs relations dans un format que les logiciels peuvent interpréter et relier entre eux.', 'semanticWeb', '["Casablanca","Maroc","se situe au","Sujet","Propriété","Objet"]'),
  (3, null, 'Systèmes répartis', 'Pr. AZBEG KEBIRA', 'Pr. KEBIRA', 'enseignant-1-systemes-repartis', 'Les systèmes distribués', 'Un système réparti réunit plusieurs ordinateurs qui communiquent et se partagent les tâches pour fournir un service commun.', 'distributed', '["Client","Serveur 1","Serveur 2","Serveur 3"]'),
  (3, null, 'Architecture Microservice', 'Pr. OUASSIT YOUSSEF', 'Pr. OUASSIT', 'enseignant-13-architecture-microservice', 'Les microservices', 'Une architecture en microservices décompose une application en services autonomes qui communiquent par des interfaces et peuvent être déployés séparément.', 'microservices', '["Appli","API","Comptes","Cours","Notes"]'),
  (3, null, 'Apprentissage Automatique (ML)', 'Pr. CHIBA ZOUHAIR', 'Pr. CHIBA', 'enseignant-7-apprentissage-automatique-ml', 'Un réseau de neurones', 'L’apprentissage automatique permet à un programme de reconnaître des régularités dans des exemples pour classer de nouvelles données ou prédire une valeur.', 'neural', '["Entrées","Couche cachée","Prédiction"]'),
  (3, null, 'Ingénierie des LLM et des agents IA', 'Pr. SAOUDI EL MEHDI', 'Pr. Saoudi', 'enseignant-15-ingenierie-des-llm-et-des-agents-ia', 'Une équipe d’agents', 'Ce module explore la conception d’agents qui utilisent de grands modèles de langage (LLM) pour planifier des tâches et interagir avec des outils.', 'agents', '["Coordination","Chercher","Comparer","Vérifier"]'),
  (3, 'crs', 'SDN & Réseaux de nouvelle génération', 'Pr. RAOUYANE BRAHIM', 'Pr. RAOUYANE', 'enseignant-14-sdn-reseaux-de-nouvelle-generation', 'Le trajet d’un paquet', 'Dans un réseau défini par logiciel (SDN), un contrôleur programmable fixe les règles que les équipements appliquent pour acheminer les données.', 'routing', '["Départ","Arrivée","Routeurs"]'),
  (3, 'crs', 'Ethical Hacking', 'Pr. FETJAH LAILA', 'Pr. FETJAH', 'enseignant-10-ethical-hacking', 'Un audit autorisé', 'Un audit de sécurité évalue les risques dans un périmètre autorisé et propose des corrections.', 'steps', '["Périmètre","Évaluation","Rapport"]'),
  (3, 'crs', 'Virtualisation des systèmes & Cloud', 'Pr. ERRAIS MOHAMMED', 'Pr. ERRAIS', 'enseignant-16-virtualisation-des-systemes-cloud', 'La virtualisation', 'Un hyperviseur partage les ressources physiques entre plusieurs machines virtuelles.', 'steps', '["Serveur","Hyperviseur","Machines"]'),
  (3, 'sd', 'Traitement des données multimédia', 'Pr. JAI ANDALOUSSI SAID', 'Pr. ANDALOUSSI', 'enseignant-11-traitement-des-donnees-multimedia', 'Une image en pixels', 'Le traitement multimédia regroupe les méthodes qui permettent de représenter, de transformer et d’analyser des images, des sons et des vidéos.', 'pixels', '["Image","Pixels"]'),
  (3, 'sd', 'Analyse des données dans le Web', 'Pr. BAHANI KHALID', 'Pr. BAHANI', 'enseignant-2-analyse-des-donnees-dans-le-web', 'Impressions et clics', 'L’analyse des données du Web permet d’étudier les parcours de navigation et de comprendre comment les internautes interagissent avec les pages d’un site.', 'regression', '["x","y","x : impressions","y : clics"]'),
  (3, 'sd', 'Ingénierie des ontologies', 'Pr. CHBIHI LOUHDI MOHAMMED REDA', 'Pr. CHBIHI', 'enseignant-5-ingenierie-des-ontologies', 'Les relations entre concepts', 'Une ontologie décrit les concepts d’un domaine et les relations qui les relient.', 'steps', '["Étudiant","suit","Module"]');

create temporary table recovery_matches on commit drop as
select v.*,m.id module_id,t.id teacher_id,count(m.id) over (partition by v.fragment) matches
from recovery_lessons v left join (public.modules m join public.teachers t on t.id=m.teacher_id)
  on v.module=m.name and v.semester=m.semester_id and v.track is not distinct from m.track_code
  and v.teacher=t.name;

with updated as (
  update public.teachers t set short_name=v.short_name
  from (select teacher_id,min(short_name) short_name from recovery_matches
    where matches=1 group by teacher_id having count(distinct short_name)=1) v
  where t.id=v.teacher_id and t.short_name is null returning t.id
)
insert into recovery_log select 'teacher labels',count(*) from updated;

with updated as (
  update public.modules m set anchor='module-'||m.id,
    legacy_anchors=array[v.fragment,regexp_replace(v.fragment,'^enseignant-[0-9]+-','enseignant-'||v.teacher_id||'-')]
  from recovery_matches v where v.matches=1 and m.id=v.module_id and m.anchor is null and cardinality(m.legacy_anchors)=0
  returning m.id
)
insert into recovery_log select 'teacher links',count(*) from updated;

with added as (
  insert into public.module_lessons(module_id,heading,definition,diagram_key,labels)
    select module_id,heading,definition,diagram,labels from recovery_matches where matches=1
  on conflict (module_id) do nothing returning module_id
)
insert into recovery_log select 'lessons',count(*) from added;

select * from recovery_log order by area;
select module, matches from recovery_matches where matches <> 1;
select v.slug,case when a.id is null then 'missing' when a.title<>v.title then 'changed title'
  else 'existing metadata differs' end as review
from recovery_stories v left join public.articles a on a.slug=v.slug
where a.id is null or a.title<>v.title or (a.headline,a.icon,a.display_date,a.date_precision,a.position,a.home_position)
  is distinct from (v.headline,v.icon,v.display_date,v.date_precision,v.position,v.home_position);
select key as missing_approved_speaker from public.site_sections where key='home.faculty' and speaker_id is null;
select m.path, a.mime_type<>m.mime_type as type_conflict, o.name is null as missing_object
from recovery_media m join public.assets a using(path)
left join storage.objects o on o.bucket_id='isi-media' and o.name=m.path
where a.mime_type<>m.mime_type or o.name is null;
rollback;
