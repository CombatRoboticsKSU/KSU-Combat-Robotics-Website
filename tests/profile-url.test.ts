import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseProfileUrl } from '../src/lib/profile-url.ts';

test('accepts http(s) links and blank values', () => {
	assert.equal(parseProfileUrl(' https://www.kent.edu/faculty/example '), 'https://www.kent.edu/faculty/example');
	assert.equal(parseProfileUrl(''), '');
	assert.equal(parseProfileUrl('   '), '');
});

test('rejects non-web and malformed links', () => {
	assert.equal(parseProfileUrl('javascript:alert(1)'), null);
	assert.equal(parseProfileUrl('mailto:someone@example.com'), null);
	assert.equal(parseProfileUrl('kent.edu/faculty'), null);
});
