import {ChangeDetectionStrategy, Component, EventEmitter, Input, Output} from '@angular/core';
import {MatAutocompleteSelectedEvent} from '@angular/material/autocomplete';

import {IGame} from '../../../../common/types/IGame';

@Component({
  selector: 'parent-game-chooser',
  templateUrl: './parent-game-chooser.component.html',
  styleUrls: ['./parent-game-chooser.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ParentGameChooserComponent {

  @Input()
  public games: IGame[] = [];

  @Input()
  public parentGame: IGame | undefined;

  @Output()
  public parentGameChange = new EventEmitter<IGame | undefined>();

  public searchText = '';

  public get filteredGamesNames(): string[] {
    const filterValue = this.searchText.toLowerCase();

    return this.games
      .map((game: IGame) => game.name)
      .filter((gameName: string) => !filterValue || gameName.toLowerCase().includes(filterValue));
  }

  onInput(event: Event): void {
    this.searchText = (event.target as HTMLInputElement).value;
    this.parentGame = undefined;
    this.parentGameChange.emit(this.parentGame);
  }

  selected(event: MatAutocompleteSelectedEvent): void {
    const gameName = event.option.viewValue;

    this.parentGame = this.games.find((game: IGame) => game.name === gameName);
    this.searchText = gameName;
    this.parentGameChange.emit(this.parentGame);
  }

  remove(): void {
    this.parentGame = undefined;
    this.searchText = '';
    this.parentGameChange.emit(this.parentGame);
  }
}