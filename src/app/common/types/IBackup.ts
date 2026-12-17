import {IGame} from "./IGame";
import {ISetup} from "./ISetup";
import {IConsole} from "./IConsole";

export interface IBackup {
  games: Array<IGame>;
  setup?: ISetup;
  consoles?: IConsole[];
  version?: number;
  dateChanged?: string;
}
