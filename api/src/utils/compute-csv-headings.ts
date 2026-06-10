/**
 * Compute stable CSV column headings from the user's requested fields and the actual data.
 *
 * Respects requested field order while ensuring every heading maps to actual data keys.
 * Returns null to let json2csv auto-detect when fields contains '*' or is empty.
 */
export function computeInlineCsvHeadings(requestedFields: string[], data: Record<string, any>[]): string[] | null {
	if (!requestedFields || requestedFields.length === 0 || requestedFields.includes('*')) {
		return null;
	}

	if (!data || data.length === 0) return null;

	// Collect all flattened keys present in ANY record (not just the first).
	// This prevents missing columns when the first record has null for a relation
	// but later records have expanded sub-fields.
	const dataKeys = new Set<string>();

	for (const record of data) {
		collectFlatKeys(record, '', dataKeys);
	}

	// Build headings: requested fields that exist in data, preserving request order
	const headings: string[] = [];
	const used = new Set<string>();

	for (const field of requestedFields) {
		if (dataKeys.has(field)) {
			headings.push(field);
			used.add(field);
		}
	}

	// Append any data keys not covered by requested fields (safety net).
	// Skip keys that are a prefix of already-used keys (e.g., skip "author" when "author.name" is used),
	// which happens when some records have null relations while others have expanded sub-fields.
	for (const key of dataKeys) {
		if (!used.has(key) && !isPrefixOfUsedKey(key, used)) {
			headings.push(key);
		}
	}

	return headings.length > 0 ? headings : null;
}

/**
 * Recursively collect flattened dot-notation keys from a record.
 * Mirrors json2csv's flatten({ separator: '.' }) transform behavior.
 */
function collectFlatKeys(obj: any, prefix: string, keys: Set<string>): void {
	if (obj === null || obj === undefined) {
		if (prefix) keys.add(prefix);
		return;
	}

	if (typeof obj !== 'object') {
		if (prefix) keys.add(prefix);
		return;
	}

	if (Array.isArray(obj)) {
		// Arrays are treated as single values (matching flatten behavior for O2M/A2O)
		if (prefix) keys.add(prefix);
		return;
	}

	// Date objects and other special objects are treated as leaf values
	if (obj instanceof Date) {
		if (prefix) keys.add(prefix);
		return;
	}

	for (const [key, value] of Object.entries(obj)) {
		const fullKey = prefix ? `${prefix}.${key}` : key;
		collectFlatKeys(value, fullKey, keys);
	}
}

/**
 * Check if a key is a dot-prefix of any used key.
 * E.g., "author" is a prefix of "author.name" or "author.address.city".
 */
function isPrefixOfUsedKey(key: string, usedKeys: Set<string>): boolean {
	const prefix = key + '.';

	for (const used of usedKeys) {
		if (used.startsWith(prefix)) return true;
	}

	return false;
}
