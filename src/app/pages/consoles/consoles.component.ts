import {ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit} from '@angular/core';
import {Router} from '@angular/router';
import {Subscription} from 'rxjs';

import {ConsolesService} from '../../common/services/consoles.service';
import {IConsoleItem} from '../../common/types/IConsoleItem';
import {ErrorService} from '../../parts/error/error.service';
import {ConfirmService} from '../../parts/confirm/confirm.service';
import {IBackup} from '../../common/types/IBackup';
import {EStatus} from '../../common/types/EStatus';
import {statusLabel, translate} from '../../common/i18n/ru';
import {routs} from '../../common/navigate.constants';
import {ALL_GAMES_LIST} from '../../common/types/ICombinedGamesObject';
import {NULL_CONSOLE_ID} from '../../common/logics/consoles';

@Component({
  selector: 'consoles',
  templateUrl: './consoles.component.html',
  styleUrls: ['./consoles.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConsolesComponent implements OnInit, OnDestroy {

  public consoles: IConsoleItem[] = [];
  public searchText = '';
  public newConsoleName = '';
  public renamedConsoleID: number | null = null;
  public renamedConsoleNewName = '';

  private subscription: Subscription = new Subscription();

  constructor(
    private consolesService: ConsolesService,
    private errorService: ErrorService,
    private confirmService: ConfirmService,
    private changeDetectorRef: ChangeDetectorRef,
    private router: Router
  ) {

    this.subscription.add(
      consolesService.consolesLoadChannel.subscribe((consoles: IConsoleItem[]) => {
        this.consoles = consoles;
        this.changeDetectorRef.markForCheck();
      })
    );

    this.subscription.add(
      consolesService.consoleCreateChannel.subscribe((backup: IBackup) => {
        this.newConsoleName = '';
        this.loadConsoles();
      })
    );

    this.subscription.add(
      consolesService.consoleSaveChannel.subscribe((backup: IBackup) => {
        this.renamedConsoleID = null;
        this.renamedConsoleNewName = '';
        this.loadConsoles();
      })
    );

    this.subscription.add(
      consolesService.consoleDeleteChannel.subscribe((backup: IBackup) => {
        this.loadConsoles();
      })
    );
  }

  ngOnInit(): void {
    this.loadConsoles();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onSearchChange(): void {
    this.loadConsoles();
  }

  onAddConsole(): void {
    const consoleName = this.newConsoleName.trim();

    if (!consoleName) {
      this.errorService.errorChannel.next('consoles.emptyName');
      return;
    }

    if (this.isConsoleExisted(consoleName)) {
      this.errorService.errorChannel.next('consoles.existed');
      return;
    }

    this.consolesService.consoleCreateChannel.next(consoleName);
  }

  onStartRename(consoleItem: IConsoleItem): void {
    this.renamedConsoleID = consoleItem.id;
    this.renamedConsoleNewName = consoleItem.name;
  }

  onCancelRename(): void {
    this.renamedConsoleID = null;
    this.renamedConsoleNewName = '';
  }

  onSaveRename(consoleID: number): void {
    const newName = this.renamedConsoleNewName.trim();

    if (!newName) {
      this.errorService.errorChannel.next('consoles.emptyName');
      return;
    }

    const consoleItem = this.consoles.find((item: IConsoleItem) => item.id === consoleID);
    const oldName = consoleItem ? consoleItem.name : '';

    if (newName !== oldName && this.isConsoleExisted(newName)) {
      this.errorService.errorChannel.next('consoles.existed');
      return;
    }

    this.consolesService.consoleSaveChannel.next({id: consoleID, newName});
  }

  onDeleteConsole(consoleID: number): void {
    this.confirmService.openConfirmDialog('consoles.confirmDelete').subscribe(() => {
      if (this.confirmService.isConfirm) {
        this.consolesService.consoleDeleteChannel.next(consoleID);
      }
    });
  }

  getConsoleLabel(consoleItem: IConsoleItem): string {
    return consoleItem.name ? consoleItem.name : translate('consoles.noConsole');
  }

  onShowConsoleGames(consoleItem: IConsoleItem): void {
    const consoleFilter = consoleItem.id === NULL_CONSOLE_ID ? 'noConsole' : consoleItem.id;

    this.router.navigate([routs.games, ALL_GAMES_LIST], {
      queryParams: {console: consoleFilter}
    });
  }

  getStatusCounts(consoleItem: IConsoleItem): Array<{count: number, cssClass: string, icon: string, title: string}> {
    return [
      {
        count: consoleItem.gamesCountByStatus[EStatus.IN_PROGRESS],
        cssClass: 'in-progress',
        icon: 'directions_run',
        title: `${statusLabel(EStatus.IN_PROGRESS)}: ${consoleItem.gamesCountByStatus[EStatus.IN_PROGRESS]}`
      },
      {
        count: consoleItem.gamesCountByStatus[EStatus.DONE],
        cssClass: 'done',
        icon: 'check_circle',
        title: `${statusLabel(EStatus.DONE)}: ${consoleItem.gamesCountByStatus[EStatus.DONE]}`
      },
      {
        count: consoleItem.gamesCountByStatus[EStatus.ABANDONED],
        cssClass: 'abandoned',
        icon: 'close',
        title: `${statusLabel(EStatus.ABANDONED)}: ${consoleItem.gamesCountByStatus[EStatus.ABANDONED]}`
      }
    ];
  }

  private isConsoleExisted(consoleName: string): boolean {
    return this.consoles.some((consoleItem: IConsoleItem) => consoleItem.name === consoleName);
  }

  private loadConsoles(): void {
    this.consolesService.consolesLoadChannel.next(this.searchText);
  }
}