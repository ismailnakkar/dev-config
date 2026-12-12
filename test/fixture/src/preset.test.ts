import {afterEach, describe, expect, it, vi} from 'vitest';
import {secondsLeft} from './countdown';

describe('the vitest preset', () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it('runs on happy-dom', () => {
        document.body.innerHTML = '<button type="button">Go</button>';

        expect(document.querySelector('button')?.textContent).toBe('Go');
    });

    it('fakes Date and performance with the timers', () => {
        vi.useFakeTimers();
        const deadline = Date.now() + 5_000;
        const start = performance.now();

        vi.advanceTimersByTime(2_000);

        expect(secondsLeft(deadline)).toBe(3);
        expect(performance.now() - start).toBe(2_000);
    });

    it('stubs a global for one test', () => {
        vi.stubGlobal('stubbedByPreviousTest', true);

        expect(globalThis).toHaveProperty('stubbedByPreviousTest', true);
    });

    it('unstubs it before the next', () => {
        expect(globalThis).not.toHaveProperty('stubbedByPreviousTest');
    });

    it('spies on a method for one test', () => {
        vi.spyOn(Math, 'random').mockReturnValue(2);

        expect(Math.random()).toBe(2);
    });

    it('restores it before the next', () => {
        expect(Math.random()).toBeLessThan(1);
    });
});
