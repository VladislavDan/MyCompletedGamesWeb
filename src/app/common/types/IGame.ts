import {EStatus} from './EStatus';
import {EGameType} from './EGameType';

export interface IGame {
  id: number;
  name: string;
  consoleID?: number | null;
  isTogether: boolean;
  image?: string
  status: EStatus
  finishDate?: number | null
  type?: EGameType
  parentId?: number | null
}
