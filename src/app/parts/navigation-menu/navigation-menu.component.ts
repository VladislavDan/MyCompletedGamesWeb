import {ChangeDetectionStrategy, Component} from '@angular/core';

import {routs} from '../../common/navigate.constants';
import {EStatus} from '../../common/types/EStatus';

@Component({
  selector: 'navigation-menu',
  templateUrl: './navigation-menu.component.html',
  styleUrls: ['./navigation-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NavigationMenuComponent {

  public routs = routs;
  public statuses = EStatus;
}