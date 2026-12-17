import {ICombinedGamesObject} from '../../../common/types/ICombinedGamesObject';
import {IGame} from '../../../common/types/IGame';
import {EStatus} from '../../../common/types/EStatus';
import {isDlcGame} from '../../../common/logics/gameType';

export const getDlcCountByGameID = (games: ICombinedGamesObject): {[gameID: number]: number} => {
  const countByGameID: {[gameID: number]: number} = {};

  Object.keys(games).forEach((status: string) => {
    games[status as EStatus].forEach((game: IGame) => {
      if (isDlcGame(game) && game.parentId) {
        countByGameID[game.parentId] = (countByGameID[game.parentId] || 0) + 1;
      }
    });
  });

  return countByGameID;
};