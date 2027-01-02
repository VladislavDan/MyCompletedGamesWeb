import {IGame} from './IGame';
import {EStatus} from './EStatus';

export const ALL_GAMES_LIST = 'All';

export type GamesListName = EStatus | typeof ALL_GAMES_LIST;

export type ICombinedGamesObject = {
  [key in GamesListName]: IGame[]
};
