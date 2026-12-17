import {Injectable} from '@angular/core';

import {LocalStorageService} from './local-storage.service';
import {IBackup} from '../types/IBackup';

@Injectable()
export class InitializationDataService {

  public countOfGames: number = 0;
  public windowHeight = 0;
  public windowWidth = 0;

  constructor(private localStorageService: LocalStorageService) {

    this.localStorageService.getBackupFromStorage().subscribe((backup: IBackup) => {
      this.countOfGames = backup.games.length;
    });
  }
}