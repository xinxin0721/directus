import type { Relation, SchemaOverview } from '@directus/types';
import { describe, expect, test } from 'vitest';
import type { FieldMap } from '../permissions/modules/fetch-allowed-field-map/fetch-allowed-field-map.js';
import { reduceSchema } from './reduce-schema.js';

function createSchema(collections: Record<string, string[]>, relations: Relation[]): SchemaOverview {
	const schema: SchemaOverview = { collections: {}, relations };

	for (const [name, fields] of Object.entries(collections)) {
		schema.collections[name] = {
			collection: name,
			primary: 'id',
			singleton: false,
			note: null,
			sortField: null,
			accountability: 'all',
			fields: {},
		};

		for (const field of fields) {
			schema.collections[name]!.fields[field] = {
				field,
				defaultValue: null,
				nullable: true,
				generated: false,
				type: 'string',
				dbType: 'varchar',
				precision: null,
				scale: null,
				special: [],
				note: null,
				alias: false,
				validation: null,
			};
		}
	}

	return schema;
}

describe('reduceSchema', () => {
	describe('M2A relations', () => {
		const m2aRelation: Relation = {
			collection: 'pages',
			field: 'content',
			related_collection: null,
			schema: null,
			meta: {
				id: 1,
				many_collection: 'pages',
				many_field: 'content',
				one_collection: null,
				one_field: null,
				one_collection_field: 'collection',
				one_allowed_collections: ['headings', 'paragraphs', 'images'],
				junction_field: 'item',
				sort_field: null,
				one_deselect_action: 'nullify',
			},
		};

		const schema = createSchema(
			{
				pages: ['id', 'title', 'content'],
				headings: ['id', 'text'],
				paragraphs: ['id', 'body'],
				images: ['id', 'url'],
			},
			[m2aRelation],
		);

		test('keeps relation with all collections when all have permissions', () => {
			const fieldMap: FieldMap = {
				pages: ['*'],
				headings: ['*'],
				paragraphs: ['*'],
				images: ['*'],
			};

			const result = reduceSchema(schema, fieldMap);

			expect(result.relations).toHaveLength(1);
			expect(result.relations[0]!.meta!.one_allowed_collections).toEqual(['headings', 'paragraphs', 'images']);
		});

		test('keeps relation and filters one_allowed_collections when partial permissions', () => {
			const fieldMap: FieldMap = {
				pages: ['*'],
				headings: ['*'],
				// paragraphs and images not in fieldMap -> no permission
			};

			const result = reduceSchema(schema, fieldMap);

			expect(result.relations).toHaveLength(1);
			expect(result.relations[0]!.meta!.one_allowed_collections).toEqual(['headings']);
		});

		test('removes relation when no collection has permission', () => {
			const fieldMap: FieldMap = {
				pages: ['*'],
				// none of the allowed collections in fieldMap
			};

			const result = reduceSchema(schema, fieldMap);

			expect(result.relations).toHaveLength(0);
		});

		test('does not mutate original schema relations', () => {
			const fieldMap: FieldMap = {
				pages: ['*'],
				headings: ['*'],
			};

			reduceSchema(schema, fieldMap);

			expect(schema.relations[0]!.meta!.one_allowed_collections).toEqual(['headings', 'paragraphs', 'images']);
		});
	});

	describe('non-M2A relations', () => {
		const m2oRelation: Relation = {
			collection: 'articles',
			field: 'author',
			related_collection: 'users',
			schema: null,
			meta: {
				id: 2,
				many_collection: 'articles',
				many_field: 'author',
				one_collection: 'users',
				one_field: 'articles',
				one_collection_field: null,
				one_allowed_collections: null,
				junction_field: null,
				sort_field: null,
				one_deselect_action: 'nullify',
			},
		};

		const schema = createSchema(
			{
				articles: ['id', 'title', 'author'],
				users: ['id', 'name'],
			},
			[m2oRelation],
		);

		test('keeps M2O relation when both collections have permissions', () => {
			const fieldMap: FieldMap = {
				articles: ['*'],
				users: ['*'],
			};

			const result = reduceSchema(schema, fieldMap);

			expect(result.relations).toHaveLength(1);
		});

		test('removes M2O relation when related collection has no permission', () => {
			const fieldMap: FieldMap = {
				articles: ['*'],
			};

			const result = reduceSchema(schema, fieldMap);

			expect(result.relations).toHaveLength(0);
		});
	});
});
