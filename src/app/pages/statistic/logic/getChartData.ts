import {IGame} from '../../../common/types/IGame';
import {ChartData} from '../../../common/types/ChartData';
import {EStatus} from '../../../common/types/EStatus';
import {IConsole} from '../../../common/types/IConsole';
import {getConsoleDisplayName, NULL_CONSOLE_ID} from '../../../common/logics/consoles';

export const getChartData = (games: IGame[], consoles: IConsole[]): ChartData[] => {
  const chartData: ChartData[] = []

  consoles.forEach((consoleItem: IConsole) => {
    const itemOfChartData: ChartData = {
      name: getConsoleDisplayName(consoleItem.name),

      value: games.filter(game => {
        return (game.consoleID ?? NULL_CONSOLE_ID) === consoleItem.id && game.status === EStatus.DONE
      }).length
    };

    chartData.push(itemOfChartData);
  });

  chartData.sort((a: ChartData, b: ChartData) => {
    if(a.value > b.value) {
      return -1;
    } else if(a.value < b.value) {
      return 1;
    } else {
      return 0;
    }
  });

  return chartData;
}