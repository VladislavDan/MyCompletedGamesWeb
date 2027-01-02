import {ICombinedGamesObject} from '../../../common/types/ICombinedGamesObject';
import {IGame} from '../../../common/types/IGame';
import {isDlcGame} from '../../../common/logics/gameType';

export const getDlcCountByGameID = (games: ICombinedGamesObject): {[gameID: number]: number} => {
  const countByGameID: {[gameID: number]: number} = {};
  const seenGameIDs = new Set<number>();

  Object.keys(games).forEach((listName: string) => {
    games[listName as keyof ICombinedGamesObject].forEach((game: IGame) => {
      if (seenGameIDs.has(game.id)) {
        return;
      }

      seenGameIDs.add(game.id);

      if (isDlcGame(game) && game.parentId) {
        countByGameID[game.parentId] = (countByGameID[game.parentId] || 0) + 1;
      }
    });
  });

  return countByGameID;
};
