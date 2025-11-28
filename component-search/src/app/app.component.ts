import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SearchComponent } from './shared/search/search.component';
import { DemoListComponent } from './shared/demo-list/demo-list.component';
import { DEMO_COMPONENTS, DemoComponentMeta } from './shared/components-registry';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SearchComponent, DemoListComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'component-search';
  components: DemoComponentMeta[] = DEMO_COMPONENTS;
  filteredComponents: DemoComponentMeta[] = DEMO_COMPONENTS;
  onFiltered(list: DemoComponentMeta[]) {
    this.filteredComponents = list;
  }
}
