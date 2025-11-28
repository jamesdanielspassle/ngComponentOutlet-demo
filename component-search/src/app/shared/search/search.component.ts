import { Component, EventEmitter, Input, Output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DEMO_COMPONENTS, DemoComponentMeta } from '../components-registry';

@Component({
  selector: 'shared-search',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent {
  @Input() pslAllComponents: DemoComponentMeta[] = DEMO_COMPONENTS;
  @Output() pslFilteredComponents = new EventEmitter<DemoComponentMeta[]>();

  query = signal('');

  filteredComponents = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.pslAllComponents;
    return this.pslAllComponents.filter(c => {
      const name = c.name.toLowerCase();
      const desc = (c.description || '').toLowerCase();
      const tags = (c.tags || []).join(' ').toLowerCase();
      return name.includes(q) || desc.includes(q) || tags.includes(q);
    });
  });

  onQueryChange(value: string) {
    this.query.set(value);
    this.pslFilteredComponents.emit(this.filteredComponents());
  }
}
