import {IBackup} from "../../../common/types/IBackup";
import {IGame} from "../../../common/types/IGame";
import {IConsole} from "../../../common/types/IConsole";
import {NULL_CONSOLE_ID} from "../../../common/logics/consoles";

export const consolesFromBackup = (backup: IBackup): IConsole[] => {
  const games = Array.isArray(backup.games) ? backup.games : [];
  const consoles = Array.isArray(backup.consoles) ? backup.consoles : [];

  const hasGamesWithoutConsole = games.some((game: IGame) => game.consoleID == null);

  if (hasGamesWithoutConsole) {
    return [...consoles, {id: NULL_CONSOLE_ID, name: ''}];
  }

  return consoles;
}