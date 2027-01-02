import {IBackup} from '../types/IBackup';
import {IGame} from '../types/IGame';
import {IConsole} from '../types/IConsole';
import {IConsoleGamesCountByStatus, IConsoleItem} from '../types/IConsoleItem';
import {IConsoleSave} from '../types/IConsoleSave';
import {EStatus} from '../types/EStatus';
import {translate} from '../i18n/ru';

export const NULL_CONSOLE_ID = 0;

export const getConsoleDisplayName = (consoleName: string): string => {
  return consoleName ? consoleName : translate('consoles.noConsole');
};

const getGames = (backup: IBackup): IGame[] => {
  return Array.isArray(backup.games) ? backup.games : [];
};

const getConsoles = (backup: IBackup): IConsole[] => {
  return Array.isArray(backup.consoles) ? backup.consoles : [];
};

const getGamesCountByStatus = (games: IGame[]): IConsoleGamesCountByStatus => {
  return {
    [EStatus.IN_PROGRESS]: games.filter((game: IGame) => game.status === EStatus.IN_PROGRESS).length,
    [EStatus.DONE]: games.filter((game: IGame) => game.status === EStatus.DONE).length,
    [EStatus.ABANDONED]: games.filter((game: IGame) => game.status === EStatus.ABANDONED).length
  };
};

const getConsoleItem = (id: number, name: string, games: IGame[]): IConsoleItem => {
  return {
    id,
    name,
    gamesCount: games.length,
    gamesCountByStatus: getGamesCountByStatus(games)
  };
};

export const getConsolesItems = (backup: IBackup, searchText: string): IConsoleItem[] => {
  const games = getGames(backup);
  const filterValue = (searchText || '').toLowerCase();

  const consolesItems: IConsoleItem[] = getConsoles(backup)
    .filter((consoleItem: IConsole) => !filterValue || consoleItem.name.toLowerCase().includes(filterValue))
    .map((consoleItem: IConsole) => getConsoleItem(
      consoleItem.id,
      consoleItem.name,
      games.filter((game: IGame) => game.consoleID === consoleItem.id)
    ))
    .sort((firstItem: IConsoleItem, secondItem: IConsoleItem) => firstItem.name.localeCompare(secondItem.name));

  const gamesWithoutConsole = games.filter((game: IGame) => game.consoleID == null);
  const noConsoleLabel = translate('consoles.noConsole').toLowerCase();

  if (!filterValue || noConsoleLabel.includes(filterValue)) {
    consolesItems.unshift(getConsoleItem(NULL_CONSOLE_ID, '', gamesWithoutConsole));
  }

  return consolesItems;
};

export const createConsole = (backup: IBackup, name: string): IBackup => {
  if (!name) {
    return backup;
  }

  if (!Array.isArray(backup.consoles)) {
    backup.consoles = [];
  }

  backup.consoles.push({id: Date.now(), name});

  return backup;
};

export const renameConsole = (backup: IBackup, consoleSave: IConsoleSave): IBackup => {
  const {id, newName} = consoleSave;

  if (!newName) {
    return backup;
  }

  const consoleItem = getConsoles(backup).find((item: IConsole) => item.id === id);

  if (!consoleItem || consoleItem.name === newName) {
    return backup;
  }

  consoleItem.name = newName;

  return backup;
};

export const deleteConsole = (backup: IBackup, consoleID: number): IBackup => {
  if (consoleID === NULL_CONSOLE_ID) {
    return backup;
  }

  getGames(backup).forEach((game: IGame) => {
    if (game.consoleID === consoleID) {
      game.consoleID = null;
    }
  });

  backup.consoles = getConsoles(backup).filter((consoleItem: IConsole) => consoleItem.id !== consoleID);

  return backup;
};

export const resolveConsoleName = (backup: IBackup, consoleID: number | null | undefined): string => {
  if (consoleID == null) {
    return '';
  }

  const consoleItem = getConsoles(backup).find((item: IConsole) => item.id === consoleID);

  return consoleItem ? consoleItem.name : '';
};