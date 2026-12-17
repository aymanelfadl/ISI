-- Visibilité des médias liés et bucket privé isi-media
begin;

create policy read_linked_assets on public.assets for
select to anon, authenticated using (
        exists (
            select 1
            from public.articles a
            where
                a.cover_id = assets.id
        )
        or exists (
            select 1
            from public.article_attachments f
            where
                f.asset_id = assets.id
        )
        or exists (
            select 1
            from public.students s
            where
                s.photo_id = assets.id
        )
        or exists (
            select 1
            from public.employers e
            where
                e.logo_id = assets.id
        )
    );

insert into
    storage.buckets (
        id,
        name,
        public,
        file_size_limit,
        allowed_mime_types
    )
values (
        'isi-media',
        'isi-media',
        false,
        10000000,
        array[
            'image/jpeg',
            'image/png',
            'image/webp',
            'application/pdf'
        ]
    );

create policy isi_manage_media on storage.objects for all to authenticated using (
    bucket_id = 'isi-media'
    and (
        select isi_private.is_admin ()
    )
)
with
    check (
        bucket_id = 'isi-media'
        and (
            select isi_private.is_admin ()
        )
    );

create policy isi_read_media on storage.objects for
select to anon, authenticated using (
        bucket_id = 'isi-media'
        and exists (
            select 1
            from public.assets a
            where
                a.path = objects.name
        )
    );

commit;