import {EStatus} from './EStatus';

export interface IGamesBulkSave {
  ids: number[];
  consoleID?: number | null;
  status?: EStatus;
}
