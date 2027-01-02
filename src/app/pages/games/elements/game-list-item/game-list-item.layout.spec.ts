import {Component} from '@angular/core';
import {TestBed, ComponentFixture} from '@angular/core/testing';
import {CommonModule} from '@angular/common';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {MatListModule} from '@angular/material/list';
import {MatIconModule} from '@angular/material/icon';
import {MatDividerModule} from '@angular/material/divider';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxModule} from '@angular/material/checkbox';

import {GameListItemComponent} from './game-list-item.component';
import {TogetherIconComponent} from '../together-icon/together-icon.component';
import {GameDateInfoComponent} from '../game-date-info/game-date-info.component';
import {StatusComponent} from '../status/status.component';
import {TranslatePipe, StatusTranslatePipe} from '../../../../common/i18n/translate.pipe';
import {IGame} from '../../../../common/types/IGame';
import {IConsoleItem} from '../../../../common/types/IConsoleItem';
import {EStatus} from '../../../../common/types/EStatus';
import {EGameType} from '../../../../common/types/EGameType';

interface IListItem {
  game: IGame;
  dlcCount: number;
}

@Component({
  template: `
    <div class="list-host" [style.width.px]="width">
      <mat-list>
        <game-list-item *ngFor="let item of items"
                        [game]="item.game"
                        [consoles]="consoles"
                        [dlcCount]="item.dlcCount">
        </game-list-item>
      </mat-list>
    </div>
  `
})
class LayoutHostComponent {
  public width = 700;
  public consoles: IConsoleItem[] = [
    {id: 1, name: 'PlayStation 5', gamesCount: 10, gamesCountByStatus: {'In Progress': 2, Done: 7, Abandoned: 1}},
    {id: 2, name: 'Xbox Series X', gamesCount: 5, gamesCountByStatus: {'In Progress': 1, Done: 4, Abandoned: 0}}
  ];
  public items: IListItem[] = [
    {
      game: {
        id: 1,
        name: 'The Witcher 3: Wild Hunt — Complete Edition',
        consoleID: 1,
        isTogether: true,
        status: EStatus.DONE,
        finishDate: 1700000000000
      },
      dlcCount: 2
    },
    {
      game: {
        id: 2,
        name: 'Red Dead Redemption 2',
        consoleID: 2,
        isTogether: false,
        status: EStatus.IN_PROGRESS
      },
      dlcCount: 0
    },
    {
      game: {
        id: 3,
        name: 'Cyberpunk 2077: Ultimate Edition',
        consoleID: 1,
        isTogether: true,
        status: EStatus.ABANDONED,
        type: EGameType.DLC,
        parentId: 4
      },
      dlcCount: 0
    }
  ];
}

interface IMeasuredItem {
  index: number;
  itemTop: number;
  itemBottom: number;
  itemHeight: number;
  itemHeightComputed: string;
  itemClassName: string;
  itemPaddingTop: string;
  itemPaddingBottom: string;
  contentHeight: number;
  textHeight: number;
  metaDisplay: string;
  metaHeight: number;
  metaWhiteSpace: string;
  metaOverflow: string;
  chipTop: number;
  chipBottom: number;
}

function measureItem(el: HTMLElement, index: number): IMeasuredItem {
  const rect = el.getBoundingClientRect();
  const computed = getComputedStyle(el);
  const content = el.querySelector('.mat-list-item-content') as HTMLElement;
  const text = el.querySelector('.mat-list-text') as HTMLElement;
  const meta = el.querySelector('.game-list-item_meta') as HTMLElement;
  const chip = el.querySelector('.status') as HTMLElement;
  const chipRect = chip ? chip.getBoundingClientRect() : null;

  return {
    index,
    itemTop: rect.top,
    itemBottom: rect.bottom,
    itemHeight: rect.height,
    itemHeightComputed: computed.height,
    itemClassName: el.className,
    itemPaddingTop: computed.paddingTop,
    itemPaddingBottom: computed.paddingBottom,
    contentHeight: content ? content.getBoundingClientRect().height : -1,
    textHeight: text ? text.getBoundingClientRect().height : -1,
    metaDisplay: meta ? getComputedStyle(meta).display : 'n/a',
    metaHeight: meta ? meta.getBoundingClientRect().height : -1,
    metaWhiteSpace: meta ? getComputedStyle(meta).whiteSpace : 'n/a',
    metaOverflow: meta ? getComputedStyle(meta).overflow : 'n/a',
    chipTop: chipRect ? chipRect.top : -1,
    chipBottom: chipRect ? chipRect.bottom : -1
  };
}

function renderHost(width: number): {fixture: ComponentFixture<LayoutHostComponent>, host: LayoutHostComponent, items: IMeasuredItem[]} {
  const fixture = TestBed.createComponent(LayoutHostComponent);
  fixture.componentInstance.width = width;
  fixture.detectChanges();

  const roots = Array.from(
    fixture.nativeElement.querySelectorAll('mat-list-item')
  ) as HTMLElement[];
  const items = roots.map(measureItem);

  return {fixture, host: fixture.componentInstance, items};
}

describe('GameListItemComponent layout', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        NoopAnimationsModule,
        MatListModule,
        MatIconModule,
        MatDividerModule,
        MatButtonModule,
        MatCheckboxModule
      ],
      declarations: [
        LayoutHostComponent,
        GameListItemComponent,
        TogetherIconComponent,
        GameDateInfoComponent,
        StatusComponent,
        TranslatePipe,
        StatusTranslatePipe
      ]
    }).compileComponents();
  });

  function checkNoOverlap(items: IMeasuredItem[], width: number) {
    expect(items.length).toBe(3);

    items.forEach((item) => {
      expect(item.itemHeight).toBeGreaterThan(0);
      expect(item.metaDisplay).toBe('flex');
      expect(item.textHeight).toBeLessThanOrEqual(item.contentHeight + 0.5);
      expect(item.chipBottom).toBeLessThanOrEqual(item.itemBottom + 0.5);
    });

    for (let i = 0; i < items.length - 1; i++) {
      const current = items[i];
      const next = items[i + 1];
      expect(current.chipBottom).toBeLessThanOrEqual(next.itemTop + 0.5);
      expect(next.itemTop).toBeGreaterThanOrEqual(current.itemBottom - 0.5);
    }
  }

  it('should keep the status chip inside its own item at desktop width', () => {
    const {items} = renderHost(700);
    checkNoOverlap(items, 700);
  });

  it('should keep the status chip inside its own item at mobile width', () => {
    const {items} = renderHost(360);
    checkNoOverlap(items, 360);
  });
});