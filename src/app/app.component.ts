import {Component, HostListener, OnDestroy, OnInit, ViewChild} from '@angular/core';

import {NavigationEnd, Router} from '@angular/router';
import {Subscription} from 'rxjs';
import {routs} from './common/navigate.constants';
import {MatSidenav} from '@angular/material/sidenav';
import {BreakpointObserver} from '@angular/cdk/layout';
import {InitializationDataService} from './common/services/initialization-data.service';
import {ThemeService} from './common/services/theme.service';
import {translate} from './common/i18n/ru';
import {ScreenTitleService} from './common/services/screen-title.service';
import {ALL_GAMES_LIST, GamesListName} from './common/types/ICombinedGamesObject';
import {EStatus} from './common/types/EStatus';
import {getGamesListTitle} from './pages/games/logics/getGamesListTitle';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {

  @ViewChild('navigationMenu')
  public navigationMenu: MatSidenav | undefined;

  public title = 'MyCompletedGamesWeb';
  public screenLabel = '';
  public isGameScreen = false;
  public isMobile = false;
  public themeToggleLabel = translate('app.toggleTheme');

  private routerSubscription: Subscription;
  private breakpointSubscription: Subscription;
  private screenTitleSubscription: Subscription;
  private gamesListName: GamesListName | null = null;
  private gamesCount: number | null = null;

  constructor(
    private router: Router,
    public initializationDataService: InitializationDataService,
    private breakpointObserver: BreakpointObserver,
    public themeService: ThemeService,
    private screenTitleService: ScreenTitleService
  ) {

    this.routerSubscription = this.router.events.subscribe(params => {
      if(params instanceof NavigationEnd) {
        const url = params.urlAfterRedirects;

        this.isGameScreen = url.indexOf(routs.games) >= 0;
        this.screenLabel = this.getScreenLabel(url);
      }

      if(this.navigationMenu) {
        this.navigationMenu.close()
      }
    });

    this.breakpointSubscription = this.breakpointObserver
      .observe('(max-width: 959px)')
      .subscribe((result) => {
        this.isMobile = result.matches;
      });

    this.screenTitleSubscription = this.screenTitleService.gamesScreenTitleChannel.subscribe((title) => {
      this.gamesListName = title.listName;
      this.gamesCount = title.count;

      if (this.isGameScreen) {
        this.screenLabel = this.getGamesScreenLabel(this.router.url);
      }
    });
  }

  ngOnInit(): void {
    this.initializationDataService.windowWidth= window.innerWidth;
    this.initializationDataService.windowHeight= window.innerHeight;
  }

  ngOnDestroy(): void {
    this.routerSubscription.unsubscribe();
    this.breakpointSubscription.unsubscribe();
    this.screenTitleSubscription.unsubscribe();
  }

  onClickAdd() {
    if(this.router.url.indexOf(routs.games) >= 0) {
      this.router.navigate([routs.newGame])
    }
  }

  onToggleTheme() {
    this.themeService.toggle();
  }

  @HostListener('window:resize', ['$event'])
  onResize() {
    this.initializationDataService.windowWidth = window.innerWidth;
    this.initializationDataService.windowHeight = window.innerHeight;
  }

  private getScreenLabel(url: string): string {
    if(url.indexOf(routs.gameEditorBulk) >= 0) {
      return translate('screen.bulkEdit');
    }
    if(url.indexOf(routs.gameEditor) >= 0) {
      return translate('screen.gameEditor');
    }
    if(url.indexOf(routs.newGame) >= 0) {
      return translate('screen.newGame');
    }
    if(url.indexOf(routs.consoles) >= 0) {
      return translate('screen.consoles');
    }
    if(url.indexOf(routs.localBackups) >= 0) {
      return translate('screen.localBackups');
    }
    if(url.indexOf(routs.googleAuth) >= 0) {
      return translate('screen.googleAuth');
    }
    if(url.indexOf(routs.googleBackups) >= 0) {
      return translate('screen.googleBackups');
    }
    if(url.indexOf(routs.chart) >= 0) {
      return translate('screen.chart');
    }
    if(url.indexOf(routs.games) >= 0) {
      return this.getGamesScreenLabel(url);
    }

    return this.title;
  }

  private getGamesScreenLabel(url: string): string {
    const listName = this.getGamesListName(url);
    const title = getGamesListTitle(listName);

    if (this.gamesListName === listName && this.gamesCount !== null) {
      return `${title} ${this.gamesCount}`;
    }

    return title;
  }

  private getGamesListName(url: string): GamesListName {
    const path = url.split('?')[0];
    const listName = decodeURIComponent(path.split('/')[2] || '');

    if (listName === EStatus.DONE || listName === EStatus.IN_PROGRESS
      || listName === EStatus.ABANDONED || listName === ALL_GAMES_LIST) {
      return listName;
    }

    return EStatus.IN_PROGRESS;
  }
}