create index idx_companies_owner_created on companies (owner_id, created_at desc);
create index idx_contacts_owner_created on contacts (owner_id, created_at desc);
create index idx_deals_owner_stage on deals (owner_id, stage);
create index idx_deals_owner_created on deals (owner_id, created_at desc);
create index idx_activities_owner_due on activities (owner_id, due_at);
