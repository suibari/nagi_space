/** 利用状況のページを見られる運営者（OPS-01）。空なら誰も見られない（allowlist とは逆。design D2）。 */
export function parseOperators(value: string | undefined): Set<string> {
	return new Set(
		(value ?? '')
			.split(',')
			.map((did) => did.trim())
			.filter(Boolean)
	);
}

export function isOperator(operators: Set<string>, did: string | undefined): boolean {
	return did !== undefined && operators.has(did);
}
