import {ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, Output, SimpleChanges} from '@angular/core';
import {Router} from '@angular/router';

import {routs} from '../../../../common/navigate.constants';
import {ICombinedGamesObject} from '../../../../common/types/ICombinedGamesObject';
import {IGame} from '../../../../common/types/IGame';
import {EStatus} from '../../../../common/types/EStatus';
import {IConsoleItem} from '../../../../common/types/IConsoleItem';
import {getDlcCountByGameID} from '../../logics/getDlcCountByGameID';

type GameSortBy = 'creationDate' | 'finishDate' | 'name';
type GameSortDirection = 'asc' | 'desc';

@Component({
  selector: 'games-list',
  templateUrl: './games-list.component.html',
  styleUrls: ['./games-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GamesListComponent implements OnChanges {

  @Input()
  public games: ICombinedGamesObject = {
    [EStatus.ABANDONED]: [],
    [EStatus.DONE]: [],
    [EStatus.IN_PROGRESS]: []
  };
  @Input()
  public listName: EStatus = EStatus.IN_PROGRESS;
  @Input()
  public parentId: number | null = null;
  @Input()
  public consoles: IConsoleItem[] = [];
  @Input()
  public searchToolsVisible = false;
  @Input()
  public searchToolsActive = false;

  @Output()
  public searchToolsToggle = new EventEmitter<void>();

  public sortBy: GameSortBy = 'name';
  public sortDirection: GameSortDirection = 'asc';
  public dlcCountByGameID: {[gameID: number]: number} = {};
  public selectionMode = false;
  public selectedGameIDs: {[gameID: number]: boolean} = {};

  constructor(
    private router: Router
  ) {
  }

  public get sortedGames(): IGame[] {
    const direction = this.sortDirection === 'asc' ? 1 : -1;
    const compareNames = (firstGame: IGame, secondGame: IGame) =>
      firstGame.name.localeCompare(secondGame.name, 'ru');

    return [...this.games[this.listName]].sort((firstGame: IGame, secondGame: IGame) => {
      if (this.sortBy === 'name') {
        return compareNames(firstGame, secondGame) * direction;
      }

      const firstDate = this.sortBy === 'creationDate' ? firstGame.id : firstGame.finishDate;
      const secondDate = this.sortBy === 'creationDate' ? secondGame.id : secondGame.finishDate;

      if (firstDate == null && secondDate == null) {
        return compareNames(firstGame, secondGame);
      }
      if (firstDate == null) {
        return 1;
      }
      if (secondDate == null) {
        return -1;
      }

      return (firstDate - secondDate) * direction || compareNames(firstGame, secondGame);
    });
  }

  public get selectedCount(): number {
    return Object.keys(this.selectedGameIDs).filter((gameID: string) => this.selectedGameIDs[Number(gameID)]).length;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['games']) {
      this.dlcCountByGameID = getDlcCountByGameID(this.games);
      this.pruneSelection();
    }

    if ((changes['listName'] && !changes['listName'].firstChange)
      || (changes['parentId'] && !changes['parentId'].firstChange)) {
      this.exitSelectionMode();
    }
  }

  onSortByChange(sortBy: GameSortBy) {
    this.sortBy = sortBy;
    this.sortDirection = sortBy === 'name' ? 'asc' : 'desc';
  }

  toggleSortDirection() {
    this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
  }

  onSearchToolsToggle() {
    this.searchToolsToggle.emit();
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

  onLongPress(gameID: number) {
    this.selectionMode = true;
    this.selectedGameIDs = {
      ...this.selectedGameIDs,
      [gameID]: true
    };
  }

  onSelectionToggle(gameID: number) {
    this.selectedGameIDs = {
      ...this.selectedGameIDs,
      [gameID]: !this.selectedGameIDs[gameID]
    };
  }

  onBulkEdit() {
    const ids = Object.keys(this.selectedGameIDs)
      .filter((gameID: string) => this.selectedGameIDs[Number(gameID)])
      .join(',');

    if (!ids) {
      return;
    }

    this.router.navigate([routs.gameEditorBulk], {queryParams: {ids}});
  }

  exitSelectionMode() {
    this.selectionMode = false;
    this.selectedGameIDs = {};
  }

  private pruneSelection(): void {
    if (!this.selectionMode) {
      return;
    }

    const visibleIDs = new Set(this.games[this.listName].map((game: IGame) => game.id));
    const nextSelection: {[gameID: number]: boolean} = {};

    Object.keys(this.selectedGameIDs).forEach((gameID: string) => {
      const id = Number(gameID);
      if (this.selectedGameIDs[id] && visibleIDs.has(id)) {
        nextSelection[id] = true;
      }
    });

    this.selectedGameIDs = nextSelection;
  }
}
