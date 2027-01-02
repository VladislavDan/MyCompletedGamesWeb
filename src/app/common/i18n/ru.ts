import {EGameType} from '../types/EGameType';
import {EStatus} from '../types/EStatus';

export const ru: {[key: string]: string} = {
  'common.yes': 'Да',
  'common.no': 'Нет',
  'common.ok': 'Хорошо',
  'common.error': 'Ошибка',
  'common.games': 'игр',
  'common.save': 'Сохранить',
  'common.cancel': 'Отмена',
  'common.delete': 'Удалить',
  'common.rename': 'Переименовать',
  'common.add': 'Добавить',

  'app.toggleTheme': 'Переключить тему',

  'status.done': 'Пройдено',
  'status.inProgress': 'В процессе',
  'status.abandoned': 'Брошено',

  'type.game': 'Игра',
  'type.dlc': 'DLC',

  'nav.group.games': 'Игры',
  'nav.group.management': 'Управление',
  'nav.group.backups': 'Бэкапы',
  'nav.done': 'Пройденные игры',
  'nav.inProgress': 'Игры в процессе',
  'nav.abandoned': 'Брошенные игры',
  'nav.allGames': 'Все игры',
  'nav.consoles': 'Консоли',
  'nav.chart': 'Статистика',
  'nav.googleBackups': 'Бэкапы Google Drive',
  'nav.localBackups': 'Бэкапы локального файла',

  'screen.games': 'Игры',
  'screen.gameEditor': 'Редактирование игры',
  'screen.bulkEdit': 'Редактирование нескольких игр',
  'screen.newGame': 'Новая игра',
  'screen.consoles': 'Консоли',
  'screen.chart': 'Статистика',
  'screen.googleAuth': 'Вход в Google',
  'screen.googleBackups': 'Бэкапы Google Drive',
  'screen.localBackups': 'Бэкапы локального файла',

  'search.placeholder': 'Поиск по названию',
  'search.toggle': 'Поиск и фильтрация',
  'search.clearSearch': 'Очистить поиск',
  'search.filterBy': 'Фильтр',
  'search.clearFilters': 'Сбросить фильтры',
  'search.none': 'Не важно',
  'search.together': 'Вместе',
  'search.onlyMe': 'Только я',
  'search.togetherFilter': 'Совместное прохождение',
  'search.console': 'Консоль',
  'search.status': 'Статус',
  'search.type': 'Тип',
  'search.allTypes': 'Все записи',
  'search.onlyGames': 'Только игры',
  'search.onlyDlc': 'Только DLC',
  'search.dlcOf': 'DLC игры',

  'editor.gameName': 'Название игры',
  'editor.consoleName': 'Консоль',
  'editor.together': 'Вместе',
  'editor.onlyMe': 'Только я',
  'editor.finishDate': 'Дата прохождения',
  'editor.type': 'Тип',
  'editor.status': 'Статус',
  'editor.parentGame': 'Базовая игра',
  'editor.parentGamePlaceholder': 'Название базовой игры...',
  'editor.parentGameNone': 'Без базовой игры',
  'editor.delete': 'Удалить',
  'editor.unchanged': 'Не менять',
  'editor.bulkEdit': 'Редактировать несколько игр',
  'editor.bulkEditSelected': 'Выделенные',
  'editor.selectAll': 'Выбрать все',
  'editor.deselectAll': 'Снять выделение',
  'editor.exitSelection': 'Отменить выбор',

  'game.creationDate': 'Дата создания: ',
  'game.finishDate': 'Дата прохождения: ',
  'game.dlc': 'DLC',
  'game.dlcAmount': 'DLC: ',
  'game.noDlc': 'DLC нет',

  'consoles.title': 'Консоли',
  'consoles.noConsole': 'Без консоли',
  'consoles.showGames': 'Показать игры',
  'consoles.gamesOne': 'игра',
  'consoles.gamesFew': 'игры',
  'consoles.gamesMany': 'игр',
  'consoles.name': 'Название консоли',
  'consoles.newName': 'Новое название консоли',
  'consoles.empty': 'Список консолей пуст',
  'consoles.emptyName': 'Название консоли не может быть пустым',
  'consoles.existed': 'Консоль с таким названием уже существует',
  'consoles.confirmDelete':
    'Удалить консоль? Игры этой консоли будут перенесены в «Без консоли».',
  'games.empty': 'Список игр пуст',
  'games.addGame': 'Добавить игру',
  'games.list': 'Список',
  'games.sortBy': 'Сортировка',
  'games.sort.creationDate': 'По дате создания',
  'games.sort.finishDate': 'По дате прохождения',
  'games.sort.name': 'По имени',
  'games.sort.ascending': 'По возрастанию',
  'games.sort.descending': 'По убыванию',

  'backups.save': 'Сохранить в файл',
  'backups.saveDescription': 'Сохранит текущие данные в текстовый файл на вашем устройстве.',
  'backups.confirmSaveLocal': 'Сохранить текущие данные в файл?',
  'backups.loadFile': 'Загрузить из файла',
  'backups.loadDescription': 'Загрузит данные из ранее сохранённого файла.',
  'backups.load': 'Загрузить',
  'backups.confirmLoadLocal':
    'Загрузить бэкап из файла? Текущие данные будут потеряны.',
  'backups.confirmLoadGoogle':
    'Загрузить бэкап? Несохранённые изменения будут потеряны.',
  'backups.confirmDeleteGoogle':
    'Удалить бэкап? Он будет удалён из Google Drive.',
  'backups.upload': 'Загрузить текущие данные в Google Drive',
  'backups.menu': 'Действия с бэкапом',

  'googleAuth.login': 'Войти через Google',

  'statistic.filters': 'Фильтры и настройки',
  'statistic.amountLimit': 'Общий лимит количества игр',
  'statistic.amountLimitPlaceholder': 'Лимит',
  'statistic.empty': 'Нет данных для отображения',

  'confirm.deleteGame': 'Удалить игру?',
  'confirm.changeGame': 'Сохранить изменения игры?',
  'confirm.changeGames': 'Сохранить изменения выбранных игр?',
  'confirm.discardChanges': 'Отменить изменения? Несохранённые данные будут потеряны',

  'error.title': 'Ошибка',
  'error.gameNameEmpty': 'Название игры не заполнено!',
  'error.parentGameRequired': 'Для DLC нужно выбрать базовую игру',
  'error.parentGameIsDlc': 'Базовая игра не может быть DLC',
  'error.parentGameIsSelf': 'Базовая игра не может быть самой игрой',
  'error.cannotLoadGames': 'Не удалось загрузить игры',
  'error.cannotSaveGame': 'Не удалось сохранить игру',
  'error.cannotDeleteGame': 'Не удалось удалить игру',
  'error.cannotGetGameById': 'Не удалось получить игру',
  'error.cannotReadLocalStorage': 'Не удалось прочитать локальное хранилище',
  'error.cannotLoadFile': 'Не удалось загрузить файл',
  'error.cannotConnectGoogleDrive': 'Не удалось подключиться к Google Drive',
  'error.cannotLoadBackupsNames': 'Не удалось загрузить список бэкапов',
  'error.cannotLoadBackupFile': 'Не удалось загрузить файл бэкапа',
  'error.cannotUploadBackup': 'Не удалось выгрузить бэкап',
  'error.cannotDeleteBackup': 'Не удалось удалить бэкап',
  'error.cannotLoadConsoles': 'Не удалось загрузить консоли',
  'error.cannotSaveConsoles': 'Не удалось сохранить консоли'
};

export const translate = (key: string): string => {
  return ru[key] || key;
};

export const statusLabels: {[key in EStatus]: string} = {
  [EStatus.DONE]: ru['status.done'],
  [EStatus.IN_PROGRESS]: ru['status.inProgress'],
  [EStatus.ABANDONED]: ru['status.abandoned']
};

export const statusLabel = (status: string): string => {
  return statusLabels[status as EStatus] || status;
};

export const gameTypeLabels: {[key in EGameType]: string} = {
  [EGameType.GAME]: ru['type.game'],
  [EGameType.DLC]: ru['type.dlc']
};

export const gameTypeLabel = (type?: string): string => {
  return gameTypeLabels[type as EGameType] || ru['type.game'];
};