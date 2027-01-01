import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  ViewEncapsulation
} from '@angular/core';
import {ChartData} from '../../common/types/ChartData';
import {StatisticService} from "./statistic.service";
import {Subscription} from "rxjs";
import {IConsoleShowingStatus} from "../../common/types/IConsoleShowingStatus";


@Component({
  selector: 'statistic',
  templateUrl: './statistic.component.html',
  styleUrls: ['./statistic.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class StatisticComponent implements AfterViewInit, OnDestroy, OnInit {

  @ViewChild('chartContainer', {static: false})
  public chartContainer: ElementRef<HTMLElement> | undefined;

  public chartData: ChartData[] = [];
  public consolesShowingStatus: IConsoleShowingStatus[] = [];
  public consoleGamesAmountLimit: number = 0;
  public chartWidth = 0;
  private subscriptions: Subscription = new Subscription();
  private resizeObserver: ResizeObserver | undefined;

  constructor(
    private statisticService: StatisticService
  ) {
    this.subscriptions.add(statisticService.chartDataChannel.subscribe((chartData) => {
      this.chartData = chartData;
    }));

    this.subscriptions.add(statisticService.changeGamesAmountLimitChannel.subscribe(() => {
      statisticService.gamesAmountLimitChannel.next('');
    }));

    this.subscriptions.add(statisticService.gamesAmountLimitChannel.subscribe((limit) => {
      this.consoleGamesAmountLimit = limit;
    }));

    this.subscriptions.add(statisticService.consolesShowingStatusChannel.subscribe((consoles) => {
      this.consolesShowingStatus = consoles;
    }));

    this.subscriptions.add(this.statisticService.changeConsoleShowingStatus.subscribe(() => {
      this.statisticService.consolesShowingStatusChannel.next('');
      this.statisticService.chartDataChannel.next('');
    }));
  }

  ngOnInit() {
    this.statisticService.gamesAmountLimitChannel.next('');
    this.statisticService.consolesShowingStatusChannel.next('');
    this.statisticService.chartDataChannel.next('');
  }

  ngAfterViewInit() {
    this.updateChartWidth();

    if (typeof ResizeObserver !== 'undefined' && this.chartContainer) {
      this.resizeObserver = new ResizeObserver(() => this.updateChartWidth());
      this.resizeObserver.observe(this.chartContainer.nativeElement);
    }
  }

  onChangeGamesAmountLimit(limit: number) {
    this.statisticService.changeGamesAmountLimitChannel.next(limit);
  }

  onChangeShowingConsoleStatus(showingConsoleStatus: IConsoleShowingStatus) {
    this.statisticService.changeConsoleShowingStatus.next(showingConsoleStatus);
  }

  onFiltersOpened() {
    setTimeout(() => this.updateChartWidth());
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();

    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  }

  private updateChartWidth() {
    const width = this.chartContainer ? this.chartContainer.nativeElement.clientWidth : 0;

    if (width > 0 && width !== this.chartWidth) {
      this.chartWidth = width;
    }
  }
}