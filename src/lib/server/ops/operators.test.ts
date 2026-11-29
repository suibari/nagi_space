import { describe, expect, it } from 'vitest';
import { isOperator, parseOperators } from './operators';

describe('運営者の判定（OPS-01）', () => {
	const operators = parseOperators(' did:plc:ops , did:plc:sub,');

	it('登録した DID だけを運営者とする', () => {
		expect(isOperator(operators, 'did:plc:ops')).toBe(true);
		expect(isOperator(operators, 'did:plc:sub')).toBe(true);
		expect(isOperator(operators, 'did:plc:other')).toBe(false);
	});

	it('未ログインは運営者でない', () => {
		expect(isOperator(operators, undefined)).toBe(false);
	});

	it('未設定なら誰も運営者でない', () => {
		expect(isOperator(parseOperators(undefined), 'did:plc:ops')).toBe(false);
		expect(isOperator(parseOperators(''), 'did:plc:ops')).toBe(false);
	});
});
