import {ALL_GAMES_LIST, GamesListName} from '../../../common/types/ICombinedGamesObject';
import {statusLabel, translate} from '../../../common/i18n/ru';

export const getGamesListTitle = (listName: GamesListName): string => {
  return listName === ALL_GAMES_LIST ? translate('nav.allGames') : statusLabel(listName);
};
