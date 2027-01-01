import {IBackup} from '../types/IBackup';
import {IGame} from '../types/IGame';
import {IConsole} from '../types/IConsole';
import {EGameType} from '../types/EGameType';
import {EStatus} from '../types/EStatus';

const isConsoleObjectArray = (consoles: unknown): consoles is IConsole[] => {
  return Array.isArray(consoles) && consoles.every((consoleItem: unknown) => {
    return !!consoleItem
      && typeof consoleItem === 'object'
      && typeof (consoleItem as IConsole).id === 'number'
      && typeof (consoleItem as IConsole).name === 'string';
  });
};

const migrateConsolesToObjects = (backup: IBackup): void => {
  const games = Array.isArray(backup.games) ? backup.games : [];

  let consoles: IConsole[];

  if (isConsoleObjectArray(backup.consoles)) {
    consoles = backup.consoles;
  } else {
    const names = new Set<string>();

    games.forEach((game: IGame) => {
      const consoleName = (game as {console?: string}).console;

      if (consoleName) {
        names.add(consoleName);
      }
    });

    consoles = [...names]
      .sort((firstName: string, secondName: string) => firstName.localeCompare(secondName))
      .map((name: string, index: number) => ({id: index + 1, name}));
  }

  const nameToId = new Map<string, number>();
  consoles.forEach((consoleItem: IConsole) => nameToId.set(consoleItem.name, consoleItem.id));

  games.forEach((game: IGame) => {
    const legacyGame = game as {console?: string};

    if ('console' in legacyGame) {
      const consoleName = legacyGame.console;

      if (consoleName && nameToId.has(consoleName)) {
        game.consoleID = nameToId.get(consoleName);
      } else {
        game.consoleID = null;
      }

      delete legacyGame.console;
    } else if (game.consoleID === undefined) {
      game.consoleID = null;
    }
  });

  const statisticSetup = backup.setup?.statisticSetup;

  if (statisticSetup && Array.isArray(statisticSetup.showedConsolesInStatistic)) {
    const showed = statisticSetup.showedConsolesInStatistic;

    if (showed.length === 0 || typeof showed[0] !== 'number') {
      const showedIDs: number[] = [];

      (showed as unknown as string[]).forEach((consoleName: string) => {
        if (nameToId.has(consoleName)) {
          showedIDs.push(nameToId.get(consoleName) as number);
          return;
        }

        const lowerName = consoleName.toLowerCase();
        const matched = consoles.find(
          (consoleItem: IConsole) => consoleItem.name.toLowerCase() === lowerName
        );

        if (matched) {
          showedIDs.push(matched.id);
        }
      });

      statisticSetup.showedConsolesInStatistic = showedIDs;
    }
  }

  backup.consoles = consoles;
  backup.version = 2;
};

export const normalizeBackup = (backup: IBackup): IBackup => {
  const games = Array.isArray(backup.games) ? backup.games : [];

  games.forEach((game: IGame) => {
    if (!game.type) {
      game.type = EGameType.GAME;
    }

    if ((game.status as string) === 'To Do') {
      game.status = EStatus.IN_PROGRESS;
    }
  });

  const needsMigration = (backup.version ?? 0) < 2 || !isConsoleObjectArray(backup.consoles);

  if (needsMigration) {
    migrateConsolesToObjects(backup);
  } else {
    if (!Array.isArray(backup.consoles)) {
      backup.consoles = [];
    }

    games.forEach((game: IGame) => {
      if (game.consoleID === undefined) {
        game.consoleID = null;
      }
    });
  }

  backup.games = games;

  return backup;
};