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

/**
 * System collections that affect permissions/schema.
 * Changes to these require revalidation of ALL active collaborative editing rooms.
 */
export const PERMISSION_SYSTEM_COLLECTIONS = [
	'directus_roles',
	'directus_permissions',
	'directus_policies',
	'directus_access',
	'directus_fields',
	'directus_relations',
	'directus_collections',
];
