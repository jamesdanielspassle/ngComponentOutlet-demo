import { Component, Input } from '@angular/core';
import { SelectOption } from 'src/_models/components/_shared/select-option';
import { SelectComponent } from 'src/app/_shared/components/select/select.component';
import { StopPropagationDirective } from 'src/app/_shared/directives/stop-propagation/stop-propagation.directive';
import { CheckboxComponent } from 'src/app/_shared/components/checkbox/checkbox.component';

@Component({
    selector: 'psl-checkbox-select-option',
    templateUrl: './checkbox-select-option.component.html',
    imports: [StopPropagationDirective, CheckboxComponent]
})
export class CheckboxSelectOptionComponent {

  @Input() pslOption: SelectOption;

  constructor(private parent: SelectComponent) { }

  updateSelection() {
    this.pslOption.selected = !this.pslOption.selected;

    if (this.pslOption.selected) {
      this.parent.pslFormCtrl.value.push(this.pslOption.value);
    } else {
      const currentValue: string[] = this.parent.pslFormCtrl.value;
      const index = currentValue.indexOf(this.pslOption.value);
      this.parent.pslFormCtrl.value.splice(index, 1);
    }

    this.parent.pslFormCtrl.updateValueAndValidity();
    this.parent.pslFormCtrl.markAllAsTouched();
    this.parent.pslOnChange.emit(this.pslOption);
  }

}
