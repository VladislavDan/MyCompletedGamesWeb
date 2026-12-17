import {IConsoleShowingStatus} from "../../../common/types/IConsoleShowingStatus";

export const changeConsoleShowingStatus = (
  showedConsoles: number[],
  consoleShowingStatus: IConsoleShowingStatus
): number[] => {
  const changingConsoleID = consoleShowingStatus.consoleID;
  const changingConsoleIndex = showedConsoles.indexOf(changingConsoleID)

  if(changingConsoleIndex > -1) {
    if(!consoleShowingStatus.isShow) {
      showedConsoles.splice(changingConsoleIndex, 1);
    }
  } else {
    if(consoleShowingStatus.isShow) {
      showedConsoles.push(changingConsoleID);
    }
  }
  return showedConsoles;
}