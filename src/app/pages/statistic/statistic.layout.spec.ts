import {NO_ERRORS_SCHEMA} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {CommonModule} from '@angular/common';
import {NoopAnimationsModule} from '@angular/platform-browser/animations';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {MatIconModule} from '@angular/material/icon';
import {MatExpansionModule} from '@angular/material/expansion';
import {Subject, Subscription} from 'rxjs';

import {StatisticComponent} from './statistic.component';
import {StatisticService} from './statistic.service';
import {StatisticFilterComponent} from './elements/statistic-filter/statistic-filter.component';
import {ConsoleFilterComponent} from './elements/console-filter/console-filter.component';
import {TranslatePipe} from '../../common/i18n/translate.pipe';
import {ChartData} from '../../common/types/ChartData';
import {IConsoleShowingStatus} from '../../common/types/IConsoleShowingStatus';

class FakeChannel<T> {
  public lastValue: T | undefined;
  private subject = new Subject<T>();

  public next(value: T): void {
    this.lastValue = value;
  }

  public emit(value: T): void {
    this.subject.next(value);
  }

  public subscribe(next: (data: T) => void): Subscription {
    return this.subject.subscribe(next);
  }
}

function createFakeService() {
  return {
    gamesAmountLimitChannel: new FakeChannel<string | number>(),
    changeGamesAmountLimitChannel: new FakeChannel<number>(),
    consolesShowingStatusChannel: new FakeChannel<string | IConsoleShowingStatus[]>(),
    changeConsoleShowingStatus: new FakeChannel<IConsoleShowingStatus>(),
    chartDataChannel: new FakeChannel<string | ChartData[]>()
  };
}

describe('StatisticComponent layout', () => {
  let fixture: ComponentFixture<StatisticComponent>;
  let fakeService: ReturnType<typeof createFakeService>;

  beforeEach(() => {
    fakeService = createFakeService();

    TestBed.configureTestingModule({
      declarations: [
        StatisticComponent,
        StatisticFilterComponent,
        ConsoleFilterComponent,
        TranslatePipe
      ],
      imports: [
        CommonModule,
        NoopAnimationsModule,
        MatFormFieldModule,
        MatInputModule,
        MatCheckboxModule,
        MatIconModule,
        MatExpansionModule
      ],
      providers: [
        {provide: StatisticService, useValue: fakeService}
      ],
      schemas: [NO_ERRORS_SCHEMA]
    });

    fixture = TestBed.createComponent(StatisticComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    document.documentElement.classList.remove('dark-theme');
  });

  function q(selector: string): HTMLElement {
    const el = fixture.nativeElement.querySelector(selector);
    expect(el).toBeTruthy();
    return el as HTMLElement;
  }

  it('should show the empty state with icon and message', () => {
    const empty = q('.chart-empty');
    expect(empty.textContent).toContain('Нет данных для отображения');
    expect(empty.querySelector('mat-icon')).toBeTruthy();
  });

  it('should render filter and chart as surface cards', () => {
    const cards = Array.from(
      fixture.nativeElement.querySelectorAll('.statistic-card')
    ) as HTMLElement[];
    expect(cards.length).toBe(2);

    cards.forEach((card) => {
      const styles = getComputedStyle(card);
      expect(styles.backgroundColor).toBe('rgb(255, 255, 255)');
      expect(styles.borderRadius).toBe('8px');
      expect(styles.borderTopWidth).toBe('1px');
      expect(styles.borderTopStyle).toBe('solid');
    });
  });

  it('should use dark surface in dark theme', () => {
    document.documentElement.classList.add('dark-theme');

    const card = q('.statistic-card');
    expect(getComputedStyle(card).backgroundColor).toBe('rgb(66, 66, 66)');
  });

  it('should place the filter card above the chart card', () => {
    const filter = q('.statistic-filter');
    const chartContainer = q('.chart-container');
    const position = filter.compareDocumentPosition(chartContainer);
    expect(position & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('should render the limit input with min, translations and width cap', () => {
    const label = q('.statistic-filter mat-label');
    expect(label.textContent).toContain('Общий лимит количества игр');

    const field = q('.statistic-filter_limit-field');
    expect(getComputedStyle(field).maxWidth).toBe('320px');

    const input = q('.statistic-filter input') as HTMLInputElement;
    expect(input.getAttribute('type')).toBe('number');
    expect(input.getAttribute('min')).toBe('0');
    expect(input.getAttribute('placeholder')).toBe('Лимит');

    input.value = '15';
    input.dispatchEvent(new Event('change'));
    expect(fakeService.changeGamesAmountLimitChannel.lastValue).toBe(15);
  });

  it('should render console filter caption and checkboxes from service data', () => {
    fakeService.consolesShowingStatusChannel.emit([
      {consoleID: 1, displayName: 'PS5', isShow: true},
      {consoleID: 2, displayName: 'Xbox', isShow: false}
    ]);
    fixture.detectChanges();

    const caption = q('.console-filter_caption');
    expect(caption.textContent).toContain('Консоли');

    const items = Array.from(
      fixture.nativeElement.querySelectorAll('.console-filter_item')
    ) as HTMLElement[];
    expect(items.length).toBe(2);
    expect(items[0].textContent).toContain('PS5');
    expect(items[1].textContent).toContain('Xbox');
  });

  it('should emit console status change through the service', () => {
    fakeService.consolesShowingStatusChannel.emit([
      {consoleID: 7, displayName: 'Switch', isShow: true}
    ]);
    fixture.detectChanges();

    const checkbox = q('.console-filter_item input') as HTMLInputElement;
    checkbox.click();

    expect(fakeService.changeConsoleShowingStatus.lastValue).toEqual({
      consoleID: 7,
      displayName: 'Switch',
      isShow: false
    });
  });

  it('should switch from empty state to chart when data arrives', () => {
    fakeService.chartDataChannel.emit([{name: 'PS5', value: 5}]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.chart-empty')).toBeNull();
    expect(fixture.nativeElement.querySelector('statistic-chart')).toBeTruthy();
  });
});