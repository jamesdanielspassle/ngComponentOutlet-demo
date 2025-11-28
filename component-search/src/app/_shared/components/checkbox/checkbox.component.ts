import { CommonModule } from '@angular/common';
import { AfterContentInit, Component, ContentChild, EventEmitter, Input, OnChanges, Output, TemplateRef } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';
import { TooltipDirective } from 'src/app/_shared/directives/tooltip/tooltip.directive';

@Component({
    selector: "psl-checkbox",
    templateUrl: "./checkbox.component.html",
    styleUrls: ["./checkbox.component.scss"],
    imports: [CommonModule, TooltipDirective]
})
export class CheckboxComponent implements OnChanges, AfterContentInit {

  @Input() pslIcon: string;
  @Input() pslText: string;
  @Input() pslSmall: boolean;
  @Input() pslSelected: boolean;
  @Input() pslReadOnly: boolean;
  @Input() pslDisabled: boolean;
  @Input() pslDisabledTooltip: string;
  @Input() pslInvertColours: boolean;
  @Input() pslTooltipText: string;
  @Input() pslWhiteBackground: boolean;
  /**
   * This input has been added so while using this component the form control will be updated automatically instead of the component using it needing to
   * update the value passed as pslSelected. I am opening a ticket to remove the pslSelected input and make it to work only with pslFormCtrl. PAS-10964
   */
  @Input() pslFormCtrl: UntypedFormControl;

  @Output() pslClick = new EventEmitter<void>();

  @ContentChild(TemplateRef) content: TemplateRef<any> | undefined;

  iconClass: string;
  hasContent: boolean = false;

  ngOnChanges(): void {
    if (this.pslFormCtrl) {
      this.pslSelected = this.pslFormCtrl.value;
    }
    this.updateIcon();
  }

  ngAfterContentInit(): void {
    this.hasContent = !!this.content;
  }

  click() {
    if (this.pslReadOnly || this.pslDisabled) {
      return;
    }

    if (this.pslFormCtrl) {
      this.pslSelected = !this.pslSelected;
      this.pslFormCtrl.setValue(this.pslSelected);
      this.pslFormCtrl.markAsTouched();
      this.pslFormCtrl.markAsDirty();
    }
    this.pslClick.emit();

    this.updateIcon();
  }

  updateIcon() {
    let icon: string;

    if (this.pslReadOnly) {
      if (this.pslSelected) {
        icon = "fa-solid fa-check text--orange";
      } else {
        icon = "fa-light fa-xmark";
      }
    } else {
      if (this.pslSelected) {
        icon = `${this.pslInvertColours ? "fal fa-square-check" : "fa-kit fa-checkbox-in"}  ${
          this.pslDisabled ? "text--muted" : "text--orange"
        }`;
      } else {
        icon = `fa-kit fa-checkbox-out-empty ${this.pslDisabled ? "text--muted" : ""}`;
      }
    }

    this.iconClass = icon;
  }
}
