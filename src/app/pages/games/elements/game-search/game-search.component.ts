import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges
} from '@angular/core';
import {Subscription} from 'rxjs';

import {GamesService} from '../../games.service';
import {ConsolesService} from '../../../../common/services/consoles.service';
import {Filter} from '../../../../common/types/Filter';
import {IConsoleItem} from '../../../../common/types/IConsoleItem';
import {emptyFilter, getGamesFilter} from '../../logics/getGamesFilter';

@Component({
  selector: 'game-search',
  templateUrl: './game-search.component.html',
  styleUrls: ['./game-search.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GameSearchComponent implements OnChanges, OnDestroy {

  public filter: Filter = {...emptyFilter};

  @Input()
  public parentId: number | null = null;

  @Input()
  public parentGameName = '';

  @Input()
  public consoleFilter: string | number = 'none';

  @Input()
  public toolsVisible = false;

  @Output()
  public toolsActiveChange = new EventEmitter<boolean>();

  public consoles: IConsoleItem[] = [];

  private subscription: Subscription = new Subscription();

  constructor(
    private gamesService: GamesService,
    private consolesService: ConsolesService,
    private changeDetectorRef: ChangeDetectorRef
  ) {
    this.subscription.add(
      consolesService.consolesLoadChannel.subscribe((consoles: IConsoleItem[]) => {
        this.consoles = consoles.filter((consoleItem: IConsoleItem) => consoleItem.name !== '');
        this.changeDetectorRef.markForCheck();
      })
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['consoleFilter']) {
      this.filter = {
        ...this.filter,
        consoleID: this.consoleFilter
      };
    }

    if (changes['parentId'] || changes['consoleFilter']) {
      this.consolesService.consolesLoadChannel.next('');
      this.onChangedFilter();
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onChangedFilter() {
    this.gamesService.gamesLoadChannel.next(getGamesFilter(this.filter, this.parentId));
    this.toolsActiveChange.emit(this.toolsActive);
  }

  public get toolsActive(): boolean {
    return !!this.filter.searchText || this.activeFiltersCount > 0;
  }

  public get showParentInfo(): boolean {
    return this.parentId !== null && !!this.parentGameName;
  }

  onClearSearch() {
    this.filter = {
      ...this.filter,
      searchText: ''
    };
    this.onChangedFilter();
  }

  onClearFilters() {
    this.filter = {
      ...emptyFilter,
      searchText: this.filter.searchText
    };
    this.onChangedFilter();
  }

  public get activeFiltersCount(): number {
    let count = 0;

    if (this.filter.together !== 'none') {
      count++;
    }

    if (this.filter.consoleID !== 'none') {
      count++;
    }

    if (this.filter.status !== 'none') {
      count++;
    }

    if (this.filter.type && this.filter.type !== 'none') {
      count++;
    }

    return count;
  }
}