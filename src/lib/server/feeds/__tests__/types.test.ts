import { describe, it, expect } from 'vitest';
import { CLASSIFICATION, REMOVAL_RULES, CHECK_INTERVALS } from '../types';

describe('CLASSIFICATION', () => {
	describe('isBlocked', () => {
		it('classifies 401 as blocked', () => {
			expect(CLASSIFICATION.isBlocked(401)).toBe(true);
		});

		it('classifies 403 as blocked', () => {
			expect(CLASSIFICATION.isBlocked(403)).toBe(true);
		});

		it('classifies 429 as blocked', () => {
			expect(CLASSIFICATION.isBlocked(429)).toBe(true);
		});

		it('does not classify 200 as blocked', () => {
			expect(CLASSIFICATION.isBlocked(200)).toBe(false);
		});

		it('does not classify 404 as blocked', () => {
			expect(CLASSIFICATION.isBlocked(404)).toBe(false);
		});

		it('does not classify null as blocked', () => {
			expect(CLASSIFICATION.isBlocked(null)).toBe(false);
		});
	});

	describe('isFailing', () => {
		it('classifies 500 as failing', () => {
			expect(CLASSIFICATION.isFailing(500)).toBe(true);
		});

		it('classifies 503 as failing', () => {
			expect(CLASSIFICATION.isFailing(503)).toBe(true);
		});

		it('classifies 404 as failing', () => {
			expect(CLASSIFICATION.isFailing(404)).toBe(true);
		});

		it('classifies 410 as failing', () => {
			expect(CLASSIFICATION.isFailing(410)).toBe(true);
		});

		it('does not classify 200 as failing', () => {
			expect(CLASSIFICATION.isFailing(200)).toBe(false);
		});

		it('does not classify 301 as failing', () => {
			expect(CLASSIFICATION.isFailing(301)).toBe(false);
		});

		it('classifies null as failing (network error)', () => {
			expect(CLASSIFICATION.isFailing(null)).toBe(true);
		});
	});

	describe('isHealthy', () => {
		it('classifies 200 as healthy', () => {
			expect(CLASSIFICATION.isHealthy(200)).toBe(true);
		});

		it('classifies 201 as healthy', () => {
			expect(CLASSIFICATION.isHealthy(201)).toBe(true);
		});

		it('classifies 299 as healthy', () => {
			expect(CLASSIFICATION.isHealthy(299)).toBe(true);
		});

		it('does not classify 300 as healthy', () => {
			expect(CLASSIFICATION.isHealthy(300)).toBe(false);
		});

		it('does not classify 404 as healthy', () => {
			expect(CLASSIFICATION.isHealthy(404)).toBe(false);
		});

		it('does not classify null as healthy', () => {
			expect(CLASSIFICATION.isHealthy(null)).toBe(false);
		});
	});
});

describe('REMOVAL_RULES', () => {
	it('has 21-day max failure period', () => {
		expect(REMOVAL_RULES.MAX_FAILURE_DAYS).toBe(21);
	});

	it('has 7-day badge removal period', () => {
		expect(REMOVAL_RULES.BADGE_REMOVAL_DAYS).toBe(7);
	});

	it('requires at least 2 badge missing observations', () => {
		expect(REMOVAL_RULES.MIN_BADGE_MISSING_OBSERVATIONS).toBe(2);
	});
});

describe('CHECK_INTERVALS', () => {
	it('has healthy interval between 6-12 hours', () => {
		expect(CHECK_INTERVALS.HEALTHY_MIN_HOURS).toBe(6);
		expect(CHECK_INTERVALS.HEALTHY_MAX_HOURS).toBe(12);
	});

	it('has failing escalation intervals', () => {
		expect(CHECK_INTERVALS.FAILING_FIRST_HOURS).toBe(1);
		expect(CHECK_INTERVALS.FAILING_SECOND_HOURS).toBe(6);
		expect(CHECK_INTERVALS.FAILING_DAILY_HOURS).toBe(24);
	});

	it('has blocked interval between 3-7 days', () => {
		expect(CHECK_INTERVALS.BLOCKED_MIN_HOURS).toBe(72);
		expect(CHECK_INTERVALS.BLOCKED_MAX_HOURS).toBe(168);
	});

	it('has badge missing daily check', () => {
		expect(CHECK_INTERVALS.BADGE_MISSING_HOURS).toBe(24);
	});
});