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

  public consoles: IConsoleItem[] = [];

  private _consoleID: number | null = null;

  private subscription: Subscription = new Subscription();

  @Input()
  get consoleID(): number | null {
    return this._consoleID;
  }
  set consoleID(value: number | null) {
    this._consoleID = value;
  }

  @Output()
  public consoleIDChange = new EventEmitter<number | null>();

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
    return this._consoleID === null ? this.noConsoleID : this._consoleID;
  }

  public onConsoleSelect(value: number): void {
    this._consoleID = value === this.noConsoleID ? null : value;
    this.consoleIDChange.emit(this._consoleID);
  }
}