import { describe, expect, test } from 'vitest';
import { computeInlineCsvHeadings } from './compute-csv-headings.js';

describe('computeInlineCsvHeadings', () => {
	test('returns null for wildcard fields', () => {
		expect(computeInlineCsvHeadings(['*'], [{ id: 1 }])).toBeNull();
	});

	test('returns null for empty fields', () => {
		expect(computeInlineCsvHeadings([], [{ id: 1 }])).toBeNull();
	});

	test('preserves requested field order', () => {
		const data = [{ id: 1, title: 'Hello', author: { name: 'John' } }];
		expect(computeInlineCsvHeadings(['author.name', 'title', 'id'], data)).toEqual(['author.name', 'title', 'id']);
	});

	test('excludes fields not present in data (permission-filtered)', () => {
		const data = [{ id: 1, title: 'Hello' }]; // author.name was dropped by permissions
		expect(computeInlineCsvHeadings(['id', 'author.name', 'title'], data)).toEqual(['id', 'title']);
	});

	test('scans all records, not just the first', () => {
		const data = [
			{ id: 1, author: null },
			{ id: 2, author: { name: 'Jane' } },
		];

		const result = computeInlineCsvHeadings(['id', 'author.name'], data);
		expect(result).toEqual(['id', 'author.name']);
	});

	test('appends extra data keys not in requested fields', () => {
		const data = [{ id: 1, title: 'Hello', extra: 'value' }];
		const result = computeInlineCsvHeadings(['id', 'title'], data);
		expect(result).toEqual(['id', 'title', 'extra']);
	});

	test('returns null for empty data', () => {
		expect(computeInlineCsvHeadings(['id', 'title'], [])).toBeNull();
	});

	test('handles O2M array fields as single column', () => {
		const data = [{ id: 1, headings: [{ id: 1, title: 'H1' }] }];
		const result = computeInlineCsvHeadings(['id', 'headings'], data);
		expect(result).toEqual(['id', 'headings']);
	});

	test('handles null fields correctly', () => {
		const data = [{ id: 1, author: null, title: 'Test' }];
		const result = computeInlineCsvHeadings(['id', 'author', 'title'], data);
		expect(result).toEqual(['id', 'author', 'title']);
	});
});
