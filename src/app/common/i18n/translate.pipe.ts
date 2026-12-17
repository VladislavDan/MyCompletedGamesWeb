import {Pipe, PipeTransform} from '@angular/core';

import {ru, statusLabels} from './ru';
import {EStatus} from '../types/EStatus';

@Pipe({
  name: 'tr'
})
export class TranslatePipe implements PipeTransform {

  transform(key: string): string {
    return ru[key] || key;
  }
}

@Pipe({
  name: 'statusTr'
})
export class StatusTranslatePipe implements PipeTransform {

  transform(status: string): string {
    return statusLabels[status as EStatus] || status;
  }
}