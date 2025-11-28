import { NgClass, NgIf } from '@angular/common';
import { Component, OnInit, Input } from '@angular/core';


@Component({
  selector: 'psl-avatar',
  templateUrl: './avatar.component.html',
  styleUrls: ['./avatar.component.scss'],
  imports: [
      NgClass,
      NgIf,
  ]
})
export class AvatarComponent implements OnInit {

  @Input() pslUrl: string = '';
  @Input() pslPersonName: string = '';
  @Input() pslSize: 'xs' | 'md' | 'lg' = 'md';
  @Input() pslProfileUrl: string = '';
  @Input() pslShouldLinkToProfile: boolean = true;
  @Input() pslShouldDisplayName: boolean = true;
  @Input() pslBold:boolean = false;
  @Input() pslBorderColor: string = "#ffff";

  ngOnInit(): void {
    if(!this.pslUrl){
      this.pslUrl = 'https://files.passle.net/assets/images/no_avatar.png';
    }
  }
}
