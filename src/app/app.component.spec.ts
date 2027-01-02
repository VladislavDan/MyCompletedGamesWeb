import { Component, NO_ERRORS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';

import { AppComponent } from './app.component';
import { InitializationDataService } from './common/services/initialization-data.service';
import { ThemeService } from './common/services/theme.service';
import { ScreenTitleService } from './common/services/screen-title.service';

@Component({template: ''})
class GamesScreenStubComponent {
}

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes([
          {path: 'games/:listName', component: GamesScreenStubComponent}
        ]),
        NoopAnimationsModule,
        CommonModule,
        MatToolbarModule,
        MatSidenavModule
      ],
      declarations: [
        AppComponent,
        GamesScreenStubComponent
      ],
      providers: [
        {
          provide: InitializationDataService,
          useValue: {
            countOfGames: 0,
            windowHeight: 0,
            windowWidth: 0
          }
        },
        ThemeService,
        ScreenTitleService
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'MyCompletedGamesWeb'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('MyCompletedGamesWeb');
  });

  it('should render the games screen label after navigation', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    fixture.detectChanges();

    await router.navigate(['/games', 'Done']);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.title span')?.textContent).toContain('Пройдено');
  });
});