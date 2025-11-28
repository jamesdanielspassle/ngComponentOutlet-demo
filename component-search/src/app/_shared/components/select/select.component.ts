import { NgClass, NgIf, NgStyle } from "@angular/common";
import { Component, ContentChildren, ElementRef, EventEmitter, HostListener, Input, OnChanges, Output, QueryList, SimpleChanges } from "@angular/core";
import { UntypedFormControl } from "@angular/forms";
import { Subscription } from "rxjs";
import { takeUntil } from "rxjs/operators";
import { ComponentWithDestroySubjectBase } from "src/_helpers/component-with-destroy-subject-base";
import { SelectOption } from "src/_models/components/_shared/select-option";
import { StopPropagationDirective } from "src/app/_shared/directives/stop-propagation/stop-propagation.directive";
import { SentenceCasePipe } from "src/app/_shared/pipes/sentence-case/sentence-case.pipe";
import { SearchBarComponent } from "../search-bar/search-bar.component";
import { SelectOptionComponent } from './_components/select-option/select-option.component';

@Component({
    selector: "psl-select",
    templateUrl: "./select.component.html",
    styleUrls: ["./select.component.scss"],
    imports: [NgClass, NgIf, NgStyle, SearchBarComponent, StopPropagationDirective, SentenceCasePipe]
})
export class SelectComponent extends ComponentWithDestroySubjectBase implements OnChanges  {

  @Input() pslFormCtrl: UntypedFormControl;
  @Input() pslPlaceholder: string;
  @Input() pslFullWidth: boolean;
  @Input() pslFitContentWidth:boolean;
  @Input() pslReadOnly: boolean;
  @Input() pslFilterable: boolean;
  @Input() pslFilterPlaceholder: string;
  @Input() pslRequired:boolean;
  @Input() pslIcon:string;
  @Input() pslShowAsListBox:boolean;
  @Input() pslNoBorder:boolean;
  @Input() pslDisableMobilePopUpMenu:boolean;
  @Input() pslSentenceCase:boolean;
  @Input() pslMaxHeightScroll: boolean;
  @Input() pslPaddingOverride: boolean;
  @Input() pslMaxLabelTextWidth: number;
  @Input() pslMobileStyle: boolean;

  @Output() pslOnChange = new EventEmitter<any>();
  @Output() pslOnFilter = new EventEmitter<string>();
  
  dropdownOpen: boolean = false;
  options:SelectOption[] = [];
  ctrlChangesSubscription$:Subscription;
  selectedOption:SelectOption;

  @HostListener("document:click", ["$event"])
  clickout(event) {
    if (!this.ref.nativeElement.contains(event.target)) {
      this.closeDropdown();
    }
  }

  @ContentChildren(SelectOptionComponent) projectedOptions: QueryList<SelectOptionComponent>;

  constructor(private ref: ElementRef) {
    super();
  }
  
  ngOnChanges(changes: SimpleChanges): void {
    
    if(changes.pslFormCtrl){

      if(this.ctrlChangesSubscription$){
        this.ctrlChangesSubscription$.unsubscribe();
        this.ctrlChangesSubscription$ = undefined;
      }
  
      if(this.pslFormCtrl){
        this.ctrlChangesSubscription$ =this.pslFormCtrl.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(newValue=>{
          this.updateCurrentValueText();
        });
    
        this.updateCurrentValueText();
      }
      
    }
  }

  ngAfterContentInit(): void {
    if (this.projectedOptions) {
      this.projectedOptions.forEach(option => this.addOption(option));
    }
  }

  addOption(option:SelectOptionComponent){
    const newOption = {
      text: option.pslText,
      value: option.pslValue,
      icon: option.pslIcon
    };
    
    const existingOptionIndex = this.options.findIndex(x=> x.value == newOption.value);
    if(existingOptionIndex >= 0){
      this.options[existingOptionIndex] = newOption;
    }
    else{
      this.options.push(newOption);
    }
    this.updateCurrentValueText();
  }

  updateCurrentValueText(){
    if(this.pslFormCtrl){
      this.selectedOption = this.options.find(x=> x.value == this.pslFormCtrl.value);
    }
    else{
      //No other errors will be shown in the console but the pslFromCtrl is required, so it worth warning in the console that something is not working as expected.
      console.error("<psl-select-component> - pslFormCtrl value not set.");
    }
  }
  
  closeDropdown() {
    this.dropdownOpen = false;
    this.pslOnFilter.emit("");
  }

  select(item: SelectOptionComponent) {
    this.pslFormCtrl.setValue(item.pslValue);
    this.pslOnChange.emit(item.pslValue);
    this.pslFormCtrl.markAsDirty();
    this.closeDropdown();
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  filterOptions(searchTerm: string){
    this.pslOnFilter.emit(searchTerm);
  }
}
