// nodenext: a relative import names its file.
export {secondsLeft} from './countdown';

// isolatedDeclarations: an export spells its return type.
export function expired(deadline: number) {
    return deadline <= Date.now();
}
