import {ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges} from '@angular/core';
import {Router} from '@angular/router';

import {routs} from '../../../../common/navigate.constants';
import {ICombinedGamesObject} from '../../../../common/types/ICombinedGamesObject';
import {EStatus} from '../../../../common/types/EStatus';
import {IConsoleItem} from '../../../../common/types/IConsoleItem';
import {getDlcCountByGameID} from '../../logics/getDlcCountByGameID';

@Component({
  selector: 'games-list',
  templateUrl: './games-list.component.html',
  styleUrls: ['./games-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GamesListComponent implements OnChanges {

  @Input()
  public games: ICombinedGamesObject = {
    [EStatus.TODO]: [],
    [EStatus.ABANDONED]: [],
    [EStatus.DONE]: [],
    [EStatus.IN_PROGRESS]: []
  };
  @Input()
  public listName: EStatus = EStatus.TODO;
  @Input()
  public parentId: number | null = null;
  @Input()
  public consoles: IConsoleItem[] = [];

  public dlcCountByGameID: {[gameID: number]: number} = {};

  constructor(
    private router: Router
  ) {
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['games']) {
      this.dlcCountByGameID = getDlcCountByGameID(this.games);
    }
  }

  onEditGame(gameID: number) {
      this.router.navigate([routs.gameEditor, gameID])
  }

  onShowDlc(gameID: number) {
      this.router.navigate([routs.games, this.listName], {queryParams: {parent: gameID}});
  }

  onAddGame() {
      this.router.navigate([routs.newGame]);
  }
}