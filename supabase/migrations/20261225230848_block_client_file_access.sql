-- Keep file metadata private even if future grants or permissive policies change.
create policy block_client_file_access on public.zoo_uploads as restrictive
  for all to anon, authenticated using (false) with check (false);
