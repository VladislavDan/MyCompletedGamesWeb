import {IConsole} from "../../../common/types/IConsole";
import {IConsoleShowingStatus} from "../../../common/types/IConsoleShowingStatus";
import {getConsoleDisplayName} from "../../../common/logics/consoles";

export const consolesToShowingStatus = (
  consoles: IConsole[],
  showedConsolesIDs: number[]
): IConsoleShowingStatus[] => {
  return consoles.map((consoleItem: IConsole) => {
    return {
      consoleID: consoleItem.id,
      displayName: getConsoleDisplayName(consoleItem.name),
      isShow: showedConsolesIDs.indexOf(consoleItem.id) > -1
    }
  })
}