import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  Output
} from '@angular/core';
import {Subscription} from 'rxjs';

import {ConsolesService} from '../../../../common/services/consoles.service';
import {IConsoleItem} from '../../../../common/types/IConsoleItem';

@Component({
  selector: 'console-chooser',
  templateUrl: './console-chooser.component.html',
  styleUrls: ['./console-chooser.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConsoleChooserComponent implements OnDestroy {

  public readonly noConsoleID = -1;
  public readonly unchangedID = -2;

  public consoles: IConsoleItem[] = [];

  private _consoleID: number | null = null;
  private _unchanged = false;

  private subscription: Subscription = new Subscription();

  @Input()
  public allowUnchanged = false;

  @Input()
  get consoleID(): number | null {
    return this._consoleID;
  }
  set consoleID(value: number | null) {
    this._consoleID = value;
  }

  @Input()
  get unchanged(): boolean {
    return this._unchanged;
  }
  set unchanged(value: boolean) {
    this._unchanged = value;
  }

  @Output()
  public consoleIDChange = new EventEmitter<number | null>();

  @Output()
  public unchangedChange = new EventEmitter<boolean>();

  constructor(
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

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  public get consoleSelectValue(): number {
    if (this.allowUnchanged && this._unchanged) {
      return this.unchangedID;
    }

    return this._consoleID === null ? this.noConsoleID : this._consoleID;
  }

  public onConsoleSelect(value: number): void {
    if (this.allowUnchanged && value === this.unchangedID) {
      this._unchanged = true;
      this.unchangedChange.emit(true);
      return;
    }

    this._unchanged = false;
    this._consoleID = value === this.noConsoleID ? null : value;
    this.unchangedChange.emit(false);
    this.consoleIDChange.emit(this._consoleID);
  }
}
