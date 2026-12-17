import {Injectable} from "@angular/core";
import {Channel} from "../../../../MyTools/channel-conception/Channel";
import {LocalStorageService} from "../../common/services/local-storage.service";
import {map, tap} from "rxjs/operators";
import {IBackup} from "../../common/types/IBackup";
import {ChartData} from "../../common/types/ChartData";
import {getChartData} from "./logic/getChartData";
import {consolesFromBackup} from "./logic/consolesFromBackup";
import {consolesToShowingStatus} from "./logic/consolesToShowingStatus";
import {IConsoleShowingStatus} from "../../common/types/IConsoleShowingStatus";
import {IConsole} from "../../common/types/IConsole";
import {NULL_CONSOLE_ID} from "../../common/logics/consoles";
import {changeConsoleShowingStatus} from "./logic/changeConsoleShowingStatus";
import {filteredGamesByShowedConsoles} from "./logic/filteredChartDataByShowedConsoles";
import {IGame} from "../../common/types/IGame";

@Injectable()
export class StatisticService {

  public gamesAmountLimitChannel: Channel<string, number>;
  public changeGamesAmountLimitChannel: Channel<number, IBackup>;
  public consolesShowingStatusChannel: Channel<string, IConsoleShowingStatus[]>;
  public changeConsoleShowingStatus: Channel<IConsoleShowingStatus, IBackup>;
  public chartDataChannel: Channel<string, ChartData[]>

  constructor(private storageService: LocalStorageService) {
    this.gamesAmountLimitChannel = new Channel<string, number>(
      () => storageService.getBackupFromStorage().pipe(
        map((backup: IBackup) => {
          if(
            backup.setup &&
            backup.setup.statisticSetup &&
            backup.setup.statisticSetup.consoleGamesAmountLimit
          ) {
            return backup.setup.statisticSetup.consoleGamesAmountLimit
          } else {
            return 0;
          }
        })
      )
    )

    this.changeGamesAmountLimitChannel = new Channel<number, IBackup>(
      (limit) => storageService.getBackupFromStorage().pipe(
        map((backup) => {
          if(backup.setup) {
            backup.setup.statisticSetup.consoleGamesAmountLimit = limit;
            return backup
          } else {
            backup.setup = {
              statisticSetup: {
                consoleGamesAmountLimit: limit,
                showedConsolesInStatistic: []
              }
            }
            return backup;
          }
        }),
        tap((backup) => {
          storageService.setBackupToStorage(backup);
        })
      )
    )

    this.consolesShowingStatusChannel = new Channel<string, IConsoleShowingStatus[]>(
      () => storageService.getBackupFromStorage().pipe(
        map((backup: IBackup) => {
          const showedConsoles = backup.setup?.statisticSetup.showedConsolesInStatistic;
          const consoles = consolesFromBackup(backup);
          return consolesToShowingStatus(consoles, showedConsoles || [])
        })
      )
    )

    this.chartDataChannel = new Channel<string, ChartData[]>(
      () => storageService.getBackupFromStorage().pipe(
        map((backup: IBackup) => {
          const showedConsoles = backup.setup?.statisticSetup.showedConsolesInStatistic;
          const games = filteredGamesByShowedConsoles(backup.games, showedConsoles || []);
          const showedConsoleIDs = [...new Set<number>(
            games.map((game: IGame) => game.consoleID ?? NULL_CONSOLE_ID)
          )];
          const consoles = consolesFromBackup(backup)
            .filter((consoleItem: IConsole) => showedConsoleIDs.includes(consoleItem.id));
          return getChartData(games, consoles);
        })
      )
    )

    this.changeConsoleShowingStatus = new Channel(
      (consoleShowingStatus) => storageService.getBackupFromStorage().pipe(
        map((backup: IBackup) => {
          const consoles = backup.setup?.statisticSetup.showedConsolesInStatistic;
          const updatedConsolesStatus = changeConsoleShowingStatus(consoles || [], consoleShowingStatus)
          if(backup.setup) {
            backup.setup.statisticSetup.showedConsolesInStatistic = updatedConsolesStatus;
            return backup
          } else {
            backup.setup = {
              statisticSetup: {
                consoleGamesAmountLimit: 10,
                showedConsolesInStatistic: updatedConsolesStatus
              }
            }
            return backup;
          }
        }),
        tap((backup) => {
          storageService.setBackupToStorage(backup);
        })
      )
    )
  }
}
