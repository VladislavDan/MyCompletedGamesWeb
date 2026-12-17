import {IGame} from "../../../common/types/IGame";
import {NULL_CONSOLE_ID} from "../../../common/logics/consoles";

export const filteredGamesByShowedConsoles = (
  games: IGame[],
  showedConsoles: number[]
): IGame[] => {
  return games.filter((game: IGame) => {
    return showedConsoles.indexOf(game.consoleID ?? NULL_CONSOLE_ID) > -1;
  })
}