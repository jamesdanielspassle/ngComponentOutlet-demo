import { CommonModule } from '@angular/common';
import { HttpClient, HttpEventType, HttpHeaders } from '@angular/common/http';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { APISources } from 'src/app-settings';
import { UploadType } from 'src/_enums/upload-type';
import { ComponentWithDestroySubjectBase } from 'src/_helpers/component-with-destroy-subject-base';
import { UploadedFile } from 'src/_models/api-responses/file/uploaded-file';
import { ApiService } from 'src/_services/api/api.service';
import { ProgressBarComponent } from '../progress-bar/progress-bar.component';
import { ArrayToTextPipe } from 'src/app/_shared/pipes/array-to-text/array-to-text.pipe';

@Component({
    selector: 'psl-avatar-input',
    templateUrl: './avatar-input.component.html',
    imports: [
        CommonModule,
        ReactiveFormsModule,
        ProgressBarComponent,
        ArrayToTextPipe
    ]
})
export class AvatarInputComponent extends ComponentWithDestroySubjectBase {

  @Input() pslLabel: string;
  @Input() pslAvatarUrl: string;
  @Input() pslDefaultImageUrl: string;
  @Input() pslUploadType: UploadType; 
  @Input() pslRecommendedSize: number; // px
  @Input() pslFormCtrl: FormControl = new FormControl();
  @Input() pslReadOnly: boolean;

  //Only the one required by S3FileUploadKeyHelper.GenerateUploadKeyPath is needed
  @Input() pslClientId: string;
  @Input() pslPersonId: string;
  @Input() pslPassleId: string;

  @Input() pslAvatarSize: 'xs' | 'md' | 'lg' = 'xs';
  @Input() pslMediaTypeMaxSize: number = 4; // MB

  @Output() pslOnEditAvatarInputChanged = new EventEmitter<string>();

  @ViewChild('fileDropRef') fileDrop: ElementRef;

  avatarErrorMessage: string;
  mediaTypeAllowedExtensions: string[] = ['jpg', 'png', 'gif'];
  loading: boolean;
  progress: number;
  localFileCtrl = new FormControl();

  constructor(
    private api: ApiService,
    private httpClient: HttpClient) {
    super();
  }

  removeImage() {
    this.pslFormCtrl.setValue("");
    this.pslFormCtrl.markAsDirty();
    this.pslAvatarUrl = this.pslDefaultImageUrl || "";
    this.pslOnEditAvatarInputChanged.emit("");
    this.fileDrop.nativeElement.value = "";
  }

  selectFileToUpload() {
    this.fileDrop.nativeElement.click();
  }

  onBrowseFileSelected(files: FileList) {
    if (files) {
      this.avatarErrorMessage = "";
      this.uploadFilesToMediaLibrary(files);
    } else {
      this.avatarErrorMessage = "No valid files selected";
    }
  }

  uploadFilesToMediaLibrary(files: FileList) {

    if (files.length === 0) return;

    const file = files[0];
    const fileSizeInMB = file.size / (1000 * 1000);

    const extension = file.name.split(".").pop().toLowerCase();
    if (!this.mediaTypeAllowedExtensions.includes(`${extension}`)) {
      this.avatarErrorMessage = `Valid file extensions for image files are: ${this.mediaTypeAllowedExtensions.join(", ")} (not ${extension}). Please try again with a different file.`;
      return;
    }

    if (fileSizeInMB > (this.pslMediaTypeMaxSize)) {
      this.avatarErrorMessage = `Your file is too big (${fileSizeInMB}MB). The maximum file size is ${this.pslMediaTypeMaxSize}MB for image files. Please try again with a smaller file.`;
      return;
    }

    const params = {
      fileName: file.name,
      contentType: file.type,
      fileSize: file.size,
      clientId: this.pslClientId,
      passleId: this.pslPassleId,
      personId: this.pslPersonId,
      uploadType: this.pslUploadType
    };

    this.api.post<UploadedFile>(`${APISources.File}/upload`, params).subscribe(response => {
      let headers = new HttpHeaders();
      headers = headers.set("x-amz-meta-PasselFileId", response.passleFileId);
      headers = headers.set("x-amz-meta-UploadedByPersonId", response.uploadedByPersonId);

      this.httpClient.put(response.presignedS3UploadUrl, file, { reportProgress: true, observe: 'events', headers: headers })
        .subscribe(event => {
          if (event.type === HttpEventType.UploadProgress) {
            this.progress = (100 / event.total) * event.loaded;
          }
          if (event.type === HttpEventType.Response) {
            this.updatePassleFileUploadStatus(response.passleFileId, true, response.publicFileUrl);
          }
        });
    });
  }

  updatePassleFileUploadStatus(fileId: string, uploadSuccess: boolean, fileUrl: string) {
    
    this.loading = true;

    this.api.post<void>(`${APISources.File}/update-file-upload-status`, {fileId: fileId, uploadSuccess : uploadSuccess}).subscribe(() => {
      this.loading = false;
      this.pslFormCtrl.setValue(fileId);
      this.pslFormCtrl.markAsDirty();
      this.pslAvatarUrl = fileUrl;
      this.pslOnEditAvatarInputChanged.emit(fileUrl);
      this.progress = null;
    }, (error) => {
      this.loading = false;
      this.progress = null;
      this.avatarErrorMessage = error.message ?? "Error";
    });
  }
}
