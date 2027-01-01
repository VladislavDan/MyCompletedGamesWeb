import {Injectable} from '@angular/core';
import {SocialAuthService} from 'angularx-social-login';
import {Observable, of, throwError} from 'rxjs';
import {catchError, map, switchMap} from 'rxjs/operators';

import {ErrorService} from '../../parts/error/error.service';
import {LocalStorageService} from '../../common/services/local-storage.service';
import {IGame} from '../../common/types/IGame';
import {IBackup} from '../../common/types/IBackup';
import {IGamesBulkSave} from '../../common/types/IGamesBulkSave';
import {EStatus} from '../../common/types/EStatus';
import {Channel} from "../../../../MyTools/channel-conception/Channel";

@Injectable()
export class GameEditorService {

  public gameSaveChannel: Channel<IGame, IBackup>;
  public gamesBulkSaveChannel: Channel<IGamesBulkSave, IBackup>;
  public gameDeleteChannel: Channel<number, IBackup>;
  public gameByIDChannel: Channel<number, IGame | undefined>;

  constructor(
    private socialAuthService: SocialAuthService,
    private localStorageService: LocalStorageService,
    private errorService: ErrorService,
  ) {

    this.gameSaveChannel = new Channel((game: IGame) => of(game).pipe(
      switchMap((game) => this.saveGame(game)),
      catchError((error: Error) => {
        errorService.errorChannel.next('error.cannotSaveGame');
        return throwError(error);
      })
    ));

    this.gamesBulkSaveChannel = new Channel((payload: IGamesBulkSave) => of(payload).pipe(
      switchMap((payload) => this.saveGamesBulk(payload)),
      catchError((error: Error) => {
        errorService.errorChannel.next('error.cannotSaveGame');
        return throwError(error);
      })
    ));

    this.gameDeleteChannel = new Channel((gameID: number) => of(gameID).pipe(
      switchMap((gameID: number) => this.deleteGame(gameID)),
      catchError((error: Error) => {
        errorService.errorChannel.next('error.cannotDeleteGame');
        return throwError(error);
      })
    ));

    this.gameByIDChannel = new Channel((gameID: number) => of(gameID).pipe(
      switchMap((gameID: number) => {
        return this.getGameByID(gameID)
      }),
      catchError((error: Error) => {
        errorService.errorChannel.next('error.cannotGetGameById');
        return throwError(error);
      })
    ));
  }

  getGameByID(gameID: number) {
    return of('').pipe(
      switchMap(() => this.localStorageService.getBackupFromStorage()),
      map((backup: IBackup) => {
        return backup.games.find((game: IGame) => game.id === gameID);
      })
    )
  }

  saveGame(game: IGame): Observable<IBackup> {
    return of('').pipe(
      switchMap(() => this.localStorageService.getBackupFromStorage()),
      map((backup: IBackup): IBackup => {

        if (!game.id) {
          game.id = new Date().getTime();
          backup.games.push(game);
        } else {
          const index = backup.games.findIndex((item: IGame) => {
            return item.id === game.id;
          });
          if (index === -1) {
            backup.games.push(game);
          } else {
            backup.games[index] = {...backup.games[index], ...game};
          }
        }

        backup.games.sort((firstGame: IGame, secondGame: IGame) => {
          if (firstGame.name < secondGame.name) {
            return -1;
          }
          if (firstGame.name > secondGame.name) {
            return 1;
          }
          return 0;
        });
        return backup;
      }),
      switchMap((backup: IBackup)=> this.localStorageService.setBackupToStorage(backup))
    )
  }

  saveGamesBulk(payload: IGamesBulkSave): Observable<IBackup> {
    return of('').pipe(
      switchMap(() => this.localStorageService.getBackupFromStorage()),
      map((backup: IBackup): IBackup => {
        const ids = new Set(payload.ids);
        const applyConsole = Object.prototype.hasOwnProperty.call(payload, 'consoleID');
        const applyStatus = Object.prototype.hasOwnProperty.call(payload, 'status');

        backup.games.forEach((game: IGame) => {
          if (!ids.has(game.id)) {
            return;
          }

          if (applyConsole) {
            game.consoleID = payload.consoleID ?? null;
          }

          if (applyStatus && payload.status) {
            game.status = payload.status;
            if (payload.status === EStatus.DONE) {
              game.finishDate = game.finishDate || Date.now();
            } else {
              game.finishDate = null;
            }
          }
        });

        return backup;
      }),
      switchMap((backup: IBackup)=> this.localStorageService.setBackupToStorage(backup))
    )
  }

  deleteGame(gameID: number): Observable<IBackup> {
    return this.localStorageService.getBackupFromStorage().pipe(
      map((backup: IBackup): IBackup => {
        let games: IGame[] = backup.games;
        backup.games = games.filter((filteredGame: IGame) => {
          return filteredGame.id !== gameID
        });
        backup.games.forEach((filteredGame: IGame) => {
          if (filteredGame.parentId === gameID) {
            filteredGame.parentId = null;
          }
        });
        return backup
      }),
      switchMap((backup: IBackup)=> this.localStorageService.setBackupToStorage(backup)),
      catchError((error: Error) => {
        this.errorService.errorChannel.next('error.cannotReadLocalStorage');
        return throwError(error);
      })
    )
  }
}
