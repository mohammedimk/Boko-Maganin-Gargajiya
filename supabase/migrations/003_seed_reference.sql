-- Reference data the site needs to work: editable categories + the single settings row.
-- Hausa category names are drafts: have a Hausa speaker review them before launch.

insert into public.categories (slug, name_ha, name_en, sort_order) values
  ('oils',    'Mai',            'Oils',     1),
  ('leaves',  'Ganye',          'Leaves',   2),
  ('roots',   'Saiwoyi',        'Roots',    3),
  ('seeds',   'Iri',            'Seeds',    4),
  ('powders', 'Gari',           'Powders',  5),
  ('other',   'Sauran samfura', 'Other products', 6)
on conflict (slug) do nothing;

-- WhatsApp number is left EMPTY on purpose. Set it in Admin > Settings after first sign-in.
insert into public.settings (id, site_name, default_language)
values (1, 'Maganin Gargajiya', 'ha')
on conflict (id) do nothing;
