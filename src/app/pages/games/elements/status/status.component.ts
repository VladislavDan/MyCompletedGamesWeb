import {ChangeDetectionStrategy, Component, Input} from '@angular/core';

import {EStatus} from '../../../../common/types/EStatus';

@Component({
  selector: 'status-component',
  templateUrl: './status.component.html',
  styleUrls: ['./status.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StatusComponent {

  @Input()
  public status: string = '';

  public get statusClass(): string {
    switch (this.status) {
      case EStatus.DONE:
        return 'done';
      case EStatus.IN_PROGRESS:
        return 'in-progress';
      case EStatus.TODO:
        return 'to-do';
      case EStatus.ABANDONED:
        return 'abandoned';
      default:
        return '';
    }
  }

  public get statusIcon(): string {
    switch (this.status) {
      case EStatus.DONE:
        return 'check_circle';
      case EStatus.IN_PROGRESS:
        return 'directions_run';
      case EStatus.TODO:
        return 'schedule';
      case EStatus.ABANDONED:
        return 'close';
      default:
        return 'help_outline';
    }
  }
}