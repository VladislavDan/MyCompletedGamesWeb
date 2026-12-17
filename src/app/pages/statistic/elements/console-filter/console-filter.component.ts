import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output, ViewEncapsulation} from "@angular/core";
import {MatCheckboxChange} from "@angular/material/checkbox";
import {IConsoleShowingStatus} from "../../../../common/types/IConsoleShowingStatus";

@Component({
  selector: 'console-filter',
  templateUrl: 'console-filter.component.html',
  styleUrls:['console-filter.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ConsoleFilterComponent {
  @Input()
  public consoles: IConsoleShowingStatus[] = []
  @Output()
  public checkedConsole: EventEmitter<IConsoleShowingStatus> = new EventEmitter()

  onChange = (console: IConsoleShowingStatus) => (event: MatCheckboxChange) => {
    this.checkedConsole.emit({
      isShow: event.checked,
      consoleID: console.consoleID,
      displayName: console.displayName
    })
  }
}