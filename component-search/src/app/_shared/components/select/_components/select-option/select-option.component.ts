import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { SelectComponent } from 'src/app/_shared/components/select/select.component';
import { StopPropagationDirective } from 'src/app/_shared/directives/stop-propagation/stop-propagation.directive';
import { NgClass, NgIf } from '@angular/common';
import { SentenceCasePipe } from 'src/app/_shared/pipes/sentence-case/sentence-case.pipe';

@Component({
    selector: 'psl-select-option',
    templateUrl: './select-option.component.html',
    styleUrls: ['./select-option.component.scss'],
    imports: [StopPropagationDirective, NgClass, NgIf, SentenceCasePipe]
})
export class SelectOptionComponent implements OnInit, AfterViewInit{
  
  @ViewChild("subOptionsList") subOptionsList: ElementRef;
  @Input() pslValue: any;
  @Input() pslText: string;
  @Input() pslIcon: string;
  @Input() pslIsReadOnly: boolean;

  isTitle: boolean;

  constructor(public parent: SelectComponent, private cdr: ChangeDetectorRef) {
  }
  
  ngOnInit(): void {
    this.parent.addOption(this);
  }

  ngAfterViewInit() {
    const hasSubOptions = this.subOptionsList.nativeElement.hasChildNodes();

    if (hasSubOptions) {
      this.isTitle = this.pslIsReadOnly;
      this.cdr.detectChanges();
    }
  }

  select() {
    if (this.pslIsReadOnly) {
      return;
    }
    this.parent.select(this);
  }
}
