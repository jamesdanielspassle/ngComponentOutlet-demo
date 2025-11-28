import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { Router } from '@angular/router';

export const backButtonTypes = ['primary', 'secondary', 'tertiary', 'success', 'white', 'link', 'icon', 'top-right-corner'] as const;
type BackButtonType = typeof backButtonTypes[number];

@Component({
    selector: 'psl-back-button',
    templateUrl: './back-button.component.html',
    imports: [
        CommonModule
    ]
})
export class BackButtonComponent implements OnInit{

  @Input() pslButtonText: string = 'Back';
  @Input() pslDefaultUrl: string = '/';
  @Input() pslType: BackButtonType = "secondary";
  @Input() pslButtonClasses: string = '';
  @Output() pslOnBackCall = new EventEmitter<void>();

  hasPrevious: boolean = false;

  constructor(private location: Location, private router: Router) {}

  ngOnInit(): void {
    this.hasPrevious = !!this.pslDefaultUrl || history.length > 1 || this.pslOnBackCall.observers.length > 0 ;
  }

  goBack(){

    if(this.pslOnBackCall.observers.length){
      this.pslOnBackCall.emit();
    }
    else{
      if(this.router.navigated && history.length > 1){
        this.location.back();
      }
      else{
        this.router.navigateByUrl(this.pslDefaultUrl);
      }
    }
  }
}
