export function secondsLeft(deadline: number): number {
    return Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
}
