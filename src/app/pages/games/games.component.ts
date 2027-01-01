import {Component, OnDestroy, OnInit} from '@angular/core';
import {Subscription} from 'rxjs';

import {GamesService} from './games.service';
import {ICombinedGamesObject} from '../../common/types/ICombinedGamesObject';
import {EStatus} from '../../common/types/EStatus';
import {ActivatedRoute, Router} from '@angular/router';
import {routs} from '../../common/navigate.constants';
import {GameEditorService} from '../game-editor/game-editor.service';
import {IGame} from '../../common/types/IGame';
import {ConsolesService} from '../../common/services/consoles.service';
import {IConsoleItem} from '../../common/types/IConsoleItem';

@Component({
  selector: 'games',
  templateUrl: './games.component.html',
  styleUrls: ['./games.component.scss']
})
export class GamesComponent implements OnInit, OnDestroy {

  public games: ICombinedGamesObject = {
    [EStatus.ABANDONED]: [],
    [EStatus.DONE]: [],
    [EStatus.IN_PROGRESS]: []
  };
  public listName: EStatus = EStatus.IN_PROGRESS;
  public parentId: number | null = null;
  public parentGameName = '';
  public consoles: IConsoleItem[] = [];
  public searchToolsVisible = false;
  public searchToolsActive = false;

  private subscription: Subscription = new Subscription();

  constructor(
    private gamesService: GamesService,
    private activateRoute: ActivatedRoute,
    private router: Router,
    private gameEditorService: GameEditorService,
    private consolesService: ConsolesService
  ) {

    this.subscription.add(activateRoute.params.subscribe(params => {
      const listName = params['listName'] as EStatus;

      if (!this.games[listName]) {
        this.router.navigate([routs.games, EStatus.IN_PROGRESS]);
        return;
      }

      this.listName = listName;
    }));

    this.subscription.add(activateRoute.queryParams.subscribe((params) => {
      this.parentId = params['parent'] ? Number(params['parent']) : null;
      this.parentGameName = '';
    }));

    this.subscription.add(gamesService.gamesLoadChannel.subscribe((games: ICombinedGamesObject) => {
      this.games = games;
    }));

    this.subscription.add(consolesService.consolesLoadChannel.subscribe((consoles: IConsoleItem[]) => {
      this.consoles = consoles;
    }));

    this.subscription.add(gameEditorService.gameByIDChannel.subscribe((game: IGame | undefined) => {
      if (this.parentId !== null && game && game.id === this.parentId) {
        this.parentGameName = game.name;
      }
    }));
  }

  ngOnInit(): void {
    if (this.parentId !== null) {
      this.gameEditorService.gameByIDChannel.next(this.parentId);
    }
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  onSearchToolsToggle(): void {
    this.searchToolsVisible = !this.searchToolsVisible;
  }

  onSearchToolsActiveChange(active: boolean): void {
    this.searchToolsActive = active;
  }
}