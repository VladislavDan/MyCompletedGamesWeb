import {EStatus} from './EStatus';
import {EGameType} from './EGameType';

export interface Filter {
  searchText: string;
  together: string;
  consoleID: string | number;
  status: EStatus | 'none'
  parentId?: number | null
  type?: EGameType | 'none'
}