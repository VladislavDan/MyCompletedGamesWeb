import {IBackup} from "../../../common/types/IBackup";
import {Filter} from "../../../common/types/Filter";
import {IGame} from "../../../common/types/IGame";
import {getGameType} from "../../../common/logics/gameType";

export const getFilteredGames = (backup: IBackup, filter: Filter | null): IGame[] => {

  let filteredGames = Array.isArray(backup.games) ? backup.games : [];

  if(!filter) {
    return filteredGames
  }

  if (!!filter.searchText) {
    filteredGames = filteredGames.filter((game: IGame) => {
      return game.name.toLowerCase().indexOf(filter.searchText.toLowerCase()) !== -1
    });
  }

  if (filter.consoleID != 'none') {
    if (filter.consoleID === 'noConsole') {
      filteredGames = filteredGames.filter((game: IGame) => {
        return game.consoleID == null;
      });
    } else {
      const consoleID = Number(filter.consoleID);

      filteredGames = filteredGames.filter((game: IGame) => {
        return game.consoleID === consoleID;
      });
    }
  }

  if (filter.status != 'none') {
    filteredGames = filteredGames.filter((game: IGame) => {
      return game.status === filter.status;
    });
  }

  if (filter.together != 'none') {
    const isTogether = filter.together === 'true';

    filteredGames = filteredGames.filter((game: IGame) => {
      return game.isTogether === isTogether;
    });
  }

  if (filter.type && filter.type !== 'none') {
    filteredGames = filteredGames.filter((game: IGame) => {
      return getGameType(game) === filter.type;
    });
  }

  if (filter.parentId !== undefined && filter.parentId !== null) {
    filteredGames = filteredGames.filter((game: IGame) => {
      return game.parentId === filter.parentId;
    });
  }

  return filteredGames;
}
