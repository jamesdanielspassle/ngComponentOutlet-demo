import { Type } from '@angular/core';
import { BackButtonComponent } from '../_shared/components/back-button/back-button.component';
import { AvatarComponent } from '../_shared/components/avatar/avatar.component';

export interface DemoComponentMeta {
  name: string;
  description?: string;
  tags?: string[];
  component: Type<unknown>;
  inputs?: Record<string, unknown>;
  inputSpecs?: InputSpec[];
}

export type InputType = 'string' | 'number' | 'boolean' | 'select' | 'object';

export interface InputSpec {
  name: string;
  type: InputType;
  default?: unknown;
  options?: Array<{ label: string; value: unknown }>;
  tooltip?: string;
  isInitDependent?: boolean;
}

export const DEMO_COMPONENTS: DemoComponentMeta[] = [
  { 
    name: 'BackButtonComponent',
    description: 'Primary button styles',
    tags: ['button','ui'],
    component: BackButtonComponent,
    inputs: { 
        pslButtonText: 'Click me'
    },
    inputSpecs: [
      { 
        name: 'pslButtonText',
        type: 'string',
        default: 'Click me',
        tooltip: 'Button text'
     },
    ]
  },
  { 
    name: 'AvatarComponent',
    description: 'Card layout',
    tags: ['layout','card'],
    component: AvatarComponent,
    inputs: { 
        pslSize: "md"
    },
    inputSpecs: [
      { 
        name: 'pslSize',
        type: 'select',
        default: "md",
        options: [
            { label: 'xs', value: 'xs' },
            { label: 'md', value: 'md' },
            { label: 'lg', value: 'lg' },
        ],
        tooltip: 'Avatar size in px' },
    ]
},
];
