import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';

import {IGame} from '../../../../common/types/IGame';
import {IConsoleItem} from '../../../../common/types/IConsoleItem';
import {EStatus} from '../../../../common/types/EStatus';
import {isDlcGame} from '../../../../common/logics/gameType';
import {translate} from '../../../../common/i18n/ru';

@Component({
  selector: 'game-list-item',
  templateUrl: './game-list-item.component.html',
  styleUrls: ['./game-list-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameListItemComponent {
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

  @Output()
  public editGameRequest = new EventEmitter<number>();
  @Output()
  public showDlcRequest = new EventEmitter<number>();

  public imageUrl: string = '';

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

  onEditGame(gameID: number) {
      this.editGameRequest.emit(gameID);
  }

  onShowDlc(gameID: number) {
      this.showDlcRequest.emit(gameID);
  }
}