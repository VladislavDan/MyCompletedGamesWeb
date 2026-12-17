import {ChangeDetectionStrategy, Component, ElementRef, OnDestroy, ViewChild} from '@angular/core';
import {Subscription} from 'rxjs';

import {LocalBackupsService} from './local-backups.service';
import {LocalStorageService} from '../../common/services/local-storage.service';
import {ConfirmService} from '../../parts/confirm/confirm.service';
import {IBackup} from '../../common/types/IBackup';

@Component({
  selector: 'local-backups',
  templateUrl: './local-backups.component.html',
  styleUrls: ['./local-backups.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LocalBackupsComponent implements OnDestroy {

  private subscription: Subscription = new Subscription();

  @ViewChild('fileBuffer')
  public fileBuffer: ElementRef<HTMLLinkElement & {download: string}> | undefined;

  @ViewChild('fileInput')
  public fileInput: ElementRef<HTMLInputElement> | undefined;

  constructor(
    private backupsService: LocalBackupsService,
    private localStorageService: LocalStorageService,
    private confirmService: ConfirmService
  ) {

    this.subscription.add(backupsService.backupLoadChannel.subscribe());
  }

  handleFileSelect = (event: any) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (readerEvent: any) => {
      const games: string = readerEvent.target.result;
      this.confirmService.openConfirmDialog(
        'backups.confirmLoadLocal'
      ).subscribe(()=>{
        if(this.confirmService.isConfirm) {
          this.backupsService.backupLoadChannel.next(games)
        }
      });
    };
    reader.readAsText(file);
  };

  onLoadFile() {
    if(this.fileInput) {
      this.fileInput.nativeElement.value = '';
      this.fileInput.nativeElement.click();
    }
  }

  onSaveFile() {
    this.confirmService.openConfirmDialog(
      'backups.confirmSaveLocal'
    ).subscribe(() => {
      if(!this.confirmService.isConfirm) {
        return;
      }

      this.subscription.add(this.localStorageService.getBackupFromStorage().subscribe((backup: IBackup) => {
        const fileData : string = JSON.stringify(backup, null, 4);
        const blob = new Blob([fileData], {type: "octet/stream"});
        const url = window.URL.createObjectURL(blob);
        if(this.fileBuffer){
          this.fileBuffer.nativeElement.href = url;
          this.fileBuffer.nativeElement.download = 'My Completed Games.txt';
          this.fileBuffer.nativeElement.click();
        }
        window.URL.revokeObjectURL(url);
      }));
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }
}
