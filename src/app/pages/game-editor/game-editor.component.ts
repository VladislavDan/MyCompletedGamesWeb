import {Component, OnDestroy, OnInit} from '@angular/core';
import {Location} from '@angular/common'
import {Subscription} from 'rxjs';

import {IGame} from '../../common/types/IGame';
import {ConfirmService} from '../../parts/confirm/confirm.service';
import {ActivatedRoute} from '@angular/router';
import {IBackup} from '../../common/types/IBackup';
import {GameEditorService} from './game-editor.service';
import {EStatus} from '../../common/types/EStatus';
import {EGameType} from '../../common/types/EGameType';
import {GamesService} from '../games/games.service';
import {ConsolesService} from '../../common/services/consoles.service';
import {isDlcGame} from '../../common/logics/gameType';
import {IGamesBulkSave} from '../../common/types/IGamesBulkSave';
import {routs} from '../../common/navigate.constants';

@Component({
  selector: 'game-editor',
  templateUrl: './game-editor.component.html',
  styleUrls: ['./game-editor.component.scss']
})
export class GameEditorComponent implements OnInit, OnDestroy {

  public gameName = '';
  public consoleID: number | null = null;
  public isTogether = 'false';
  public status = EStatus.DONE;
  public finishDate: Date | null = new Date()
  public gameId = -1;
  public gameType = EGameType.GAME;
  public parentGame: IGame | undefined;
  public baseGames: IGame[] = [];
  public gameTypes = EGameType;
  public statusOptions = EStatus;
  public submitted = false;
  public isBulkEdit = false;
  public bulkConsoleUnchanged = true;
  public bulkStatus: EStatus | '' = '';
  public bulkGameIDs: number[] = [];

  public get parentGameError(): string {
    if (this.gameType !== EGameType.DLC) {
      return '';
    }

    if (!this.parentGame) {
      return 'error.parentGameRequired';
    }

    if (this.parentGame.id === this.gameId) {
      return 'error.parentGameIsSelf';
    }

    if (isDlcGame(this.parentGame)) {
      return 'error.parentGameIsDlc';
    }

    return '';
  }

  public get canSaveBulk(): boolean {
    return this.bulkGameIDs.length > 0 && (!this.bulkConsoleUnchanged || !!this.bulkStatus);
  }

  private parentGameId: number | null = null;
  private initialSnapshot = '';

  private subscription: Subscription = new Subscription();

  constructor(
    private confirmService: ConfirmService,
    private gameEditorService: GameEditorService,
    private activateRoute: ActivatedRoute,
    private location: Location,
    private gamesService: GamesService,
    private consolesService: ConsolesService
  ) {
    this.isBulkEdit = this.activateRoute.snapshot.routeConfig?.path === routs.gameEditorBulk;
    this.initialSnapshot = this.editorSnapshot();

    this.subscription.add(gameEditorService.gameSaveChannel.subscribe((backup: IBackup)=>{
      this.location.back();
    }));

    this.subscription.add(gameEditorService.gamesBulkSaveChannel.subscribe((backup: IBackup)=>{
      this.location.back();
    }));

    this.subscription.add(gameEditorService.gameDeleteChannel.subscribe((backup: IBackup)=>{
      this.location.back();
    }));

    this.subscription.add(gameEditorService.gameByIDChannel.subscribe((game: IGame | undefined)=>{
      if(game){

        let finishDate

        if(game.finishDate) {
          finishDate = new Date(game.finishDate);
        } else {
          if(game.status === 'Done') {
            finishDate = new Date(game.id * 1);
          } else {
            finishDate = new Date();
          }
        }

        this.consoleID = game.consoleID ?? null;
        this.gameName = game.name;
        this.isTogether = game.isTogether.toString();
        this.status = game.status;
        this.finishDate = finishDate
        this.gameType = game.type || EGameType.GAME;
        this.parentGameId = game.parentId || null;
        this.resolveParentGame();
        this.initialSnapshot = this.editorSnapshot();
      }
    }));

    this.subscription.add(gamesService.baseGamesLoadChannel.subscribe((games: IGame[])=>{
      this.baseGames = games;
      this.resolveParentGame();
    }));

    this.subscription.add(activateRoute.params.subscribe(
      (params) => {
        if(params['id']) {
          this.gameId = Number(params['id'])
          this.gameEditorService.gameByIDChannel.next(this.gameId)
        } else {
          this.gameId = -1
        }
      }
    ));

    this.subscription.add(activateRoute.queryParams.subscribe((params) => {
      if (!this.isBulkEdit) {
        return;
      }

      this.bulkGameIDs = String(params['ids'] || '')
        .split(',')
        .map((id: string) => Number(id))
        .filter((id: number) => !!id);
      this.initialSnapshot = this.editorSnapshot();
    }));
  }

  ngOnInit(): void {
    this.gamesService.baseGamesLoadChannel.next('');
    this.consolesService.consolesLoadChannel.next('');
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onDelete() {
    this.confirmService.openConfirmDialog(
      'confirm.deleteGame'
    ).subscribe(() => {
      if(this.confirmService.isConfirm) {
        this.gameEditorService.gameDeleteChannel.next(this.gameId)
      }
    });
  }

  onSave() {
    if (this.isBulkEdit) {
      this.saveBulk();
      return;
    }

    this.submitted = true;

    if(this.gameName === '') {
      return;
    }

    if (this.gameType === EGameType.DLC && this.parentGameError) {
      return;
    }

    if(this.gameId !== -1) {
      this.confirmService.openConfirmDialog(
        'confirm.changeGame'
      ).subscribe(() => {
        if(this.confirmService.isConfirm) {
          this.gameEditorService.gameSaveChannel.next(this.getSavedGame(this.gameId))
        }
      });
    } else {
      this.gameEditorService.gameSaveChannel.next(this.getSavedGame(0))
    }
  }

  onChangeStatus(newStatus: EStatus) {
    if(newStatus === 'Done') {
      this.finishDate = this.finishDate || new Date()
    }
    this.status = newStatus
  }

  onChangeType(newType: EGameType) {
    this.gameType = newType;

    if (newType !== EGameType.DLC) {
      this.parentGame = undefined;
      this.parentGameId = null;
    }
  }

  onParentGameChange(parentGame: IGame | undefined) {
    this.parentGame = parentGame;
    this.parentGameId = parentGame ? parentGame.id : null;
  }

  cancel() {
    if (!this.isDirty) {
      this.location.back();
      return;
    }

    this.confirmService.openConfirmDialog(
      'confirm.discardChanges'
    ).subscribe(() => {
      if(this.confirmService.isConfirm) {
        this.location.back();
      }
    });
  }

  private saveBulk(): void {
    if (!this.canSaveBulk) {
      return;
    }

    this.confirmService.openConfirmDialog(
      'confirm.changeGames'
    ).subscribe(() => {
      if(this.confirmService.isConfirm) {
        this.gameEditorService.gamesBulkSaveChannel.next(this.getBulkSavePayload());
      }
    });
  }

  private getBulkSavePayload(): IGamesBulkSave {
    const payload: IGamesBulkSave = {
      ids: this.bulkGameIDs
    };

    if (!this.bulkConsoleUnchanged) {
      payload.consoleID = this.consoleID;
    }

    if (this.bulkStatus) {
      payload.status = this.bulkStatus;
    }

    return payload;
  }

  private get isDirty(): boolean {
    return this.initialSnapshot !== this.editorSnapshot();
  }

  private editorSnapshot(): string {
    if (this.isBulkEdit) {
      return JSON.stringify([
        this.bulkConsoleUnchanged,
        this.consoleID,
        this.bulkStatus,
        this.bulkGameIDs
      ]);
    }

    return JSON.stringify([
      this.gameName,
      this.consoleID,
      this.isTogether,
      this.status,
      this.gameType,
      this.parentGameId,
      this.finishDate?.getTime() ?? null
    ]);
  }

  private getSavedGame(id: number): IGame {
    return {
      id,
      name: this.gameName,
      consoleID: this.consoleID,
      isTogether: this.isTogether === 'true',
      status: this.status,
      finishDate: this.status === EStatus.DONE ? this.finishDate?.getTime() : null,
      type: this.gameType,
      parentId: this.gameType === EGameType.DLC && this.parentGame ? this.parentGame.id : null
    }
  }

  private resolveParentGame(): void {
    if (this.parentGameId === null) {
      this.parentGame = undefined;
      return;
    }

    this.parentGame = this.baseGames.find((game: IGame) => game.id === this.parentGameId);
  }
}
