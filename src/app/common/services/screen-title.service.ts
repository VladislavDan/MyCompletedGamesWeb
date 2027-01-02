import {Injectable} from '@angular/core';
import {of} from 'rxjs';

import {Channel} from '../../../../MyTools/channel-conception/Channel';
import {GamesListName} from '../types/ICombinedGamesObject';

export interface IGamesScreenTitle {
  listName: GamesListName;
  count: number;
}

@Injectable()
export class ScreenTitleService {

  public gamesScreenTitleChannel: Channel<IGamesScreenTitle, IGamesScreenTitle>;

  constructor() {
    this.gamesScreenTitleChannel = new Channel((title: IGamesScreenTitle) => of(title));
  }
}
