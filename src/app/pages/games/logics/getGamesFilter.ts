import {Filter} from '../../../common/types/Filter';
import {EGameType} from '../../../common/types/EGameType';

export const emptyFilter: Filter = {
  searchText: '',
  together: 'none',
  consoleID: 'none',
  status: 'none',
  type: 'none',
  parentId: null
};

export const getGamesFilter = (filter: Filter, parentId: number | null): Filter => {
  if (parentId === null) {
    return {...filter, parentId: null};
  }

  return {...filter, type: EGameType.DLC, parentId};
};