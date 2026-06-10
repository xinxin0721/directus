export const IRRELEVANT_COLLECTIONS = [
	'directus_activity',
	'directus_extensions',
	'directus_flows',
	'directus_folders',
	'directus_migrations',
	'directus_notifications',
	'directus_operations',
	'directus_presets',
	'directus_revisions',
	'directus_sessions',
	'directus_shares',
];

/** System collections whose changes require permission refresh for collab clients */
export const PERMISSION_COLLECTIONS = [
	'directus_roles',
	'directus_permissions',
	'directus_policies',
	'directus_access',
	'directus_fields',
	'directus_relations',
	'directus_collections',
];
