import { describe, expect, test } from 'vitest';
import { utilsExport } from './export.js';

type TestSchema = {
	articles: {
		id: number;
		title: string;
		author: {
			name: string;
			email: string;
			avatar: {
				id: number;
				url: string;
			};
		};
		blocks: any;
	};
};

describe('utilsExport', () => {
	test('flattens nested field objects to dot-notation', () => {
		const command = utilsExport<TestSchema, any, 'articles'>(
			'articles',
			'csv',
			{ fields: ['id', { author: ['name', 'email'] }] } as any,
			{},
		);

		const body = JSON.parse(command().body as string);
		expect(body.query.fields).toEqual(['id', 'author.name', 'author.email']);
	});

	test('handles M2A scoped fields', () => {
		const command = utilsExport<TestSchema, any, 'articles'>(
			'articles',
			'csv',
			{ fields: [{ blocks: { header: ['title'], footer: ['title'] } }] } as any,
			{},
		);

		const body = JSON.parse(command().body as string);
		expect(body.query.fields).toEqual(['blocks:header.title', 'blocks:footer.title']);
	});

	test('passes through string fields unchanged', () => {
		const command = utilsExport<TestSchema, any, 'articles'>(
			'articles',
			'csv',
			{ fields: ['id', 'title', 'author.name'] } as any,
			{},
		);

		const body = JSON.parse(command().body as string);
		expect(body.query.fields).toEqual(['id', 'title', 'author.name']);
	});

	test('preserves other query params unchanged', () => {
		const command = utilsExport<TestSchema, any, 'articles'>(
			'articles',
			'csv',
			{
				fields: ['id'],
				filter: { status: { _eq: 'published' } },
				sort: ['-date_created'],
				limit: 100,
			} as any,
			{},
		);

		const body = JSON.parse(command().body as string);
		expect(body.query.filter).toEqual({ status: { _eq: 'published' } });
		expect(body.query.sort).toEqual(['-date_created']);
		expect(body.query.limit).toBe(100);
	});

	test('handles query without fields', () => {
		const command = utilsExport<TestSchema, any, 'articles'>('articles', 'csv', {} as any, {});
		const body = JSON.parse(command().body as string);
		expect(body.query.fields).toBeUndefined();
	});

	test('handles deeply nested field objects', () => {
		const command = utilsExport<TestSchema, any, 'articles'>(
			'articles',
			'csv',
			{
				fields: ['id', { author: ['name', { avatar: ['id', 'url'] }] }],
			} as any,
			{},
		);

		const body = JSON.parse(command().body as string);
		expect(body.query.fields).toEqual(['id', 'author.name', 'author.avatar.id', 'author.avatar.url']);
	});
});
