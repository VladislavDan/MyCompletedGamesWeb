import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output
} from '@angular/core';

import {IGame} from '../../../../common/types/IGame';
import {IConsoleItem} from '../../../../common/types/IConsoleItem';
import {EStatus} from '../../../../common/types/EStatus';
import {isDlcGame} from '../../../../common/logics/gameType';
import {translate} from '../../../../common/i18n/ru';

const LONG_PRESS_MS = 500;
const LONG_PRESS_MOVE_PX = 10;

@Component({
  selector: 'game-list-item',
  templateUrl: './game-list-item.component.html',
  styleUrls: ['./game-list-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameListItemComponent implements OnDestroy {
  @Input()
  public game: IGame = {
    consoleID: null,
    id: -1,
    isTogether: true,
    name: '',
    status: EStatus.DONE
  };
  @Input()
  public consoles: IConsoleItem[] = [];
  @Input()
  public dlcCount = 0;
  @Input()
  public selectionMode = false;
  @Input()
  public selected = false;

  @Output()
  public editGameRequest = new EventEmitter<number>();
  @Output()
  public showDlcRequest = new EventEmitter<number>();
  @Output()
  public longPressRequest = new EventEmitter<number>();
  @Output()
  public selectionToggle = new EventEmitter<number>();

  public imageUrl: string = '';

  private pressTimer: ReturnType<typeof setTimeout> | null = null;
  private pressStartX = 0;
  private pressStartY = 0;
  private longPressTriggered = false;

  public get isDlc(): boolean {
    return isDlcGame(this.game);
  }

  public get consoleName(): string {
    if (this.game.consoleID == null) {
      return '';
    }

    const consoleItem = this.consoles.find((item: IConsoleItem) => item.id === this.game.consoleID);

    return consoleItem ? consoleItem.name : '';
  }

  public get consoleLabel(): string {
    return this.consoleName || translate('consoles.noConsole');
  }

  public get togetherLabel(): string {
    return this.game.isTogether ? translate('search.together') : translate('search.onlyMe');
  }

  ngOnDestroy(): void {
    this.clearPressTimer();
  }

  onEditGame(gameID: number) {
      this.editGameRequest.emit(gameID);
  }

  onShowDlc(gameID: number) {
      this.showDlcRequest.emit(gameID);
  }

  onItemClick(): void {
    if (this.longPressTriggered) {
      this.longPressTriggered = false;
      return;
    }

    if (this.selectionMode) {
      this.selectionToggle.emit(this.game.id);
    }
  }

  onCheckboxClick(event: Event): void {
    event.stopPropagation();
  }

  onCheckboxChange(): void {
    this.selectionToggle.emit(this.game.id);
  }

  onPointerDown(event: PointerEvent): void {
    if (this.selectionMode || event.button !== 0) {
      return;
    }

    const target = event.target as HTMLElement | null;
    if (target && target.closest('button, a, mat-checkbox')) {
      return;
    }

    this.longPressTriggered = false;
    this.pressStartX = event.clientX;
    this.pressStartY = event.clientY;
    this.clearPressTimer();
    this.pressTimer = setTimeout(() => {
      this.pressTimer = null;
      this.longPressTriggered = true;
      this.longPressRequest.emit(this.game.id);
    }, LONG_PRESS_MS);
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.pressTimer) {
      return;
    }

    const deltaX = event.clientX - this.pressStartX;
    const deltaY = event.clientY - this.pressStartY;

    if ((deltaX * deltaX) + (deltaY * deltaY) > LONG_PRESS_MOVE_PX * LONG_PRESS_MOVE_PX) {
      this.clearPressTimer();
    }
  }

  onPointerUp(): void {
    this.clearPressTimer();

    if (this.longPressTriggered) {
      setTimeout(() => {
        this.longPressTriggered = false;
      });
    }
  }

  onContextMenu(event: Event): void {
    if (this.pressTimer || this.longPressTriggered || this.selectionMode) {
      event.preventDefault();
    }
  }

  private clearPressTimer(): void {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }
}
