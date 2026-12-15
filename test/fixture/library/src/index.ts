import {secondsLeft} from './countdown.js';

export function expired(deadline: number): boolean {
    return secondsLeft(deadline) === 0;
}
