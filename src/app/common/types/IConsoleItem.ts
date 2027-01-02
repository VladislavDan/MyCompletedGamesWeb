import {EStatus} from './EStatus';

export interface IConsoleGamesCountByStatus {
  [EStatus.IN_PROGRESS]: number;
  [EStatus.DONE]: number;
  [EStatus.ABANDONED]: number;
}

export interface IConsoleItem {
  id: number;
  name: string;
  gamesCount: number;
  gamesCountByStatus: IConsoleGamesCountByStatus;
}
