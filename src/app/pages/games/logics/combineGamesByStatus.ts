import {IGame} from '../../../common/types/IGame';
import {ALL_GAMES_LIST, ICombinedGamesObject} from '../../../common/types/ICombinedGamesObject';
import {EStatus} from '../../../common/types/EStatus';

export const combineGamesByStatus = (games: IGame[]): ICombinedGamesObject => {
  const inProgressGames = games.filter((game: IGame) => {
    return game.status === EStatus.IN_PROGRESS;
  });

  const doneGames = games.filter((game: IGame) => {
    return game.status === EStatus.DONE;
  });

  const abandoned = games.filter((game: IGame) => {
    return game.status === EStatus.ABANDONED;
  });

  return {
    [EStatus.IN_PROGRESS]: inProgressGames,
    [EStatus.DONE]: doneGames,
    [EStatus.ABANDONED]: abandoned,
    [ALL_GAMES_LIST]: games
  };
}
