import {IGame} from '../types/IGame';
import {EGameType} from '../types/EGameType';

export const getGameType = (game: IGame): EGameType => {
  return game.type || EGameType.GAME;
};

export const isDlcGame = (game: IGame): boolean => {
  return getGameType(game) === EGameType.DLC;
};

export const isBaseGame = (game: IGame): boolean => {
  return !isDlcGame(game);
};