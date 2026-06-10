import type { Query } from '../../../index.js';
import type { DirectusFile } from '../../../schema/file.js';
import { formatFields } from '../../../utils/format-fields.js';
import type { RestCommand } from '../../types.js';

export type FileFormat = 'csv' | 'csv_utf8' | 'json' | 'xml' | 'yaml';

/**
 * Export a larger data set to a file in the File Library
 * @returns Nothing
 */
export const utilsExport =
	<Schema, TQuery extends Query<Schema, Schema[Collection]>, Collection extends keyof Schema>(
		collection: Collection,
		format: FileFormat,
		query: TQuery,
		file: Partial<DirectusFile<Schema>>,
	): RestCommand<void, Schema> =>
	() => {
		const serializedQuery: Record<string, any> = { ...query };

		if (Array.isArray(serializedQuery['fields'])) {
			serializedQuery['fields'] = formatFields(serializedQuery['fields'] as (string | Record<string, any>)[]);
		}

		return {
			method: 'POST',
			path: `/utils/export/${collection as string}`,
			body: JSON.stringify({ format, query: serializedQuery, file }),
		};
	};
