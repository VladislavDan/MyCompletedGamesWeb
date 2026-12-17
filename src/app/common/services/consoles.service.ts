import {Injectable} from '@angular/core';
import {Observable, of, throwError} from 'rxjs';
import {catchError, map, switchMap} from 'rxjs/operators';

import {ErrorService} from '../../parts/error/error.service';
import {LocalStorageService} from './local-storage.service';
import {IBackup} from '../types/IBackup';
import {IConsoleItem} from '../types/IConsoleItem';
import {IConsoleSave} from '../types/IConsoleSave';
import {Channel} from '../../../../MyTools/channel-conception/Channel';
import {
  createConsole,
  deleteConsole,
  getConsolesItems,
  renameConsole
} from '../logics/consoles';

@Injectable()
export class ConsolesService {

  public consolesLoadChannel: Channel<string, IConsoleItem[]>;
  public consoleCreateChannel: Channel<string, IBackup>;
  public consoleSaveChannel: Channel<IConsoleSave, IBackup>;
  public consoleDeleteChannel: Channel<number, IBackup>;

  constructor(
    private localStorageService: LocalStorageService,
    private errorService: ErrorService
  ) {

    this.consolesLoadChannel = new Channel((searchText: string) => of(searchText).pipe(
      switchMap(() => this.localStorageService.getBackupFromStorage()),
      map((backup: IBackup) => getConsolesItems(backup, searchText)),
      catchError((error: Error) => {
        errorService.errorChannel.next('error.cannotLoadConsoles');
        return throwError(error);
      })
    ));

    this.consoleCreateChannel = new Channel((consoleName: string) => of(consoleName).pipe(
      switchMap(() => this.localStorageService.getBackupFromStorage()),
      map((backup: IBackup) => createConsole(backup, consoleName)),
      switchMap((backup: IBackup) => this.localStorageService.setBackupToStorage(backup)),
      catchError((error: Error) => {
        errorService.errorChannel.next('error.cannotSaveConsoles');
        return throwError(error);
      })
    ));

    this.consoleSaveChannel = new Channel((consoleSave: IConsoleSave) => of(consoleSave).pipe(
      switchMap(() => this.localStorageService.getBackupFromStorage()),
      map((backup: IBackup) => renameConsole(backup, consoleSave)),
      switchMap((backup: IBackup) => this.localStorageService.setBackupToStorage(backup)),
      catchError((error: Error) => {
        errorService.errorChannel.next('error.cannotSaveConsoles');
        return throwError(error);
      })
    ));

    this.consoleDeleteChannel = new Channel((consoleID: number) => of(consoleID).pipe(
      switchMap(() => this.localStorageService.getBackupFromStorage()),
      map((backup: IBackup) => deleteConsole(backup, consoleID)),
      switchMap((backup: IBackup) => this.localStorageService.setBackupToStorage(backup)),
      catchError((error: Error) => {
        errorService.errorChannel.next('error.cannotSaveConsoles');
        return throwError(error);
      })
    ));

  }
}