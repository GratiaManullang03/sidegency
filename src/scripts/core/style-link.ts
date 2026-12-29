import { STYLE_PARAM, type StyleId } from '../../data/styles';
import { mustGet } from './dom';

/** Error pages: the style switch keeps the address the visitor asked for. */
export function keepAddress(target: StyleId): void {
  mustGet<HTMLAnchorElement>('.style-switch').href = `?${STYLE_PARAM}=${target}`;
}
