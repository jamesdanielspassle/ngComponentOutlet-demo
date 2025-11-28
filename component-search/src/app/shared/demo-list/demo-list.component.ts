import { Component, Input, OnChanges, SimpleChanges, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgComponentOutlet } from '@angular/common';
import { DemoComponentMeta, InputSpec } from '../components-registry';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
  selector: 'shared-demo-list',
  standalone: true,
  imports: [CommonModule, NgComponentOutlet, ReactiveFormsModule],
  templateUrl: './demo-list.component.html',
  styleUrls: ['./demo-list.component.scss']
})
export class DemoListComponent implements OnChanges, OnDestroy {
  @Input() pslComponents: DemoComponentMeta[] = [];

  forms: Record<string, FormGroup> = {};
  private subs: Record<string, Subscription> = {};
  private itemByName = new Map<string, DemoComponentMeta>();

  constructor(private fb: FormBuilder) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['pslComponents']) {
      this.itemByName.clear();
      for (const item of this.pslComponents) {
        this.itemByName.set(item.name, item);
        if (!this.forms[item.name]) {
          this.forms[item.name] = this.buildForm(item);
          this.bindForm(item.name);
        } else {
          // Update existing form with new defaults/inputs if provided
          const form = this.forms[item.name];
          const values = this.computeInitialValues(item);
          form.patchValue(values, { emitEvent: false });
        }
      }
      // Clean up forms for removed items
      Object.keys(this.forms).forEach(name => {
        if (!this.itemByName.has(name)) {
          this.subs[name]?.unsubscribe();
          delete this.subs[name];
          delete this.forms[name];
        }
      });
    }
  }

  ngOnDestroy(): void {
    Object.values(this.subs).forEach(s => s.unsubscribe());
  }

  private buildForm(item: DemoComponentMeta): FormGroup {
    const values = this.computeInitialValues(item);
    const group = this.fb.group({});
    const specs: InputSpec[] = item.inputSpecs || [];
    for (const spec of specs) {
      group.addControl(spec.name, this.fb.control(values[spec.name]));
    }
    return group;
  }

  private bindForm(name: string) {
    const form = this.forms[name];
    if (!form) return;
    this.subs[name]?.unsubscribe();
    this.subs[name] = form.valueChanges.subscribe(val => {
      const item = this.itemByName.get(name);
      if (!item) return;
      const coerced = this.coerceValues(item, val);
      // Assign new object reference so ngComponentOutlet sees input changes
      item.inputs = { ...(item.inputs || {}), ...coerced };
    });
  }

  private computeInitialValues(item: DemoComponentMeta): Record<string, any> {
    const values: Record<string, any> = {};
    const specs: InputSpec[] = item.inputSpecs || [];
    for (const spec of specs) {
      const fromInputs = item.inputs?.[spec.name];
      values[spec.name] = fromInputs ?? spec.default ?? this.defaultForType(spec.type);
    }
    return values;
  }

  private defaultForType(type: InputSpec['type']) {
    switch (type) {
      case 'boolean': return false;
      case 'number': return 0;
      case 'object': return null;
      case 'select':
      case 'string':
      default: return '';
    }
  }

  private coerceValues(item: DemoComponentMeta, val: Record<string, any>): Record<string, any> {
    const out: Record<string, any> = {};
    for (const spec of item.inputSpecs || []) {
      const v = val[spec.name];
      switch (spec.type) {
        case 'number':
          out[spec.name] = (v === '' || v === null || v === undefined) ? null : Number(v);
          break;
        case 'boolean':
          out[spec.name] = !!v;
          break;
        case 'object':
          out[spec.name] = v; // Expect object or handle separately in UI
          break;
        case 'select':
        case 'string':
        default:
          out[spec.name] = v;
      }
    }
    return out;
  }
}
