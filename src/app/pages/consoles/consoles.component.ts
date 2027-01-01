import {ChangeDetectionStrategy, ChangeDetectorRef, Component, OnDestroy, OnInit} from '@angular/core';
import {Subscription} from 'rxjs';

import {ConsolesService} from '../../common/services/consoles.service';
import {IConsoleItem} from '../../common/types/IConsoleItem';
import {ErrorService} from '../../parts/error/error.service';
import {ConfirmService} from '../../parts/confirm/confirm.service';
import {IBackup} from '../../common/types/IBackup';
import {translate} from '../../common/i18n/ru';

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
    private changeDetectorRef: ChangeDetectorRef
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

  getGamesCountLabel(count: number): string {
    const absCount = Math.abs(count) % 100;
    const lastDigit = absCount % 10;

    if (absCount > 10 && absCount < 20) {
      return `${count} ${translate('consoles.gamesMany')}`;
    }

    if (lastDigit === 1) {
      return `${count} ${translate('consoles.gamesOne')}`;
    }

    if (lastDigit >= 2 && lastDigit <= 4) {
      return `${count} ${translate('consoles.gamesFew')}`;
    }

    return `${count} ${translate('consoles.gamesMany')}`;
  }

  private isConsoleExisted(consoleName: string): boolean {
    return this.consoles.some((consoleItem: IConsoleItem) => consoleItem.name === consoleName);
  }

  private loadConsoles(): void {
    this.consolesService.consolesLoadChannel.next(this.searchText);
  }
}