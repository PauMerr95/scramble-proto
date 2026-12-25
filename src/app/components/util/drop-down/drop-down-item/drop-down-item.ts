import { Component, input, output, effect, viewChild, ElementRef } from '@angular/core';

@Component({
  selector: 'app-drop-down-item',
  imports: [],
  template: `
  <div class="drop-down-item-wrapper"
  #item
  [class.targeted]="isTargeted()"
  (click)="onClick.emit(optionID())">
    <span [attr.id]="optionID()">{{optionName()}}</span>
  </div>
  `,
  styles: `
    span {
      height: inherit;
      width: inherit;
      display: flex;
      justify-content: stretch;

      font-size: 11px;
    }
    div {
      display: flex;
      justify-content: flex-start;
      height: 20px;
      width: 100%;
      pointer-events: all;
      padding: 0 6px 0 6px;

      color: var(--text);
      border-bottom: 1px dashed var(--secondary);
      background: var(--raised);
    }
    div:hover{
      cursor: pointer;
      background-color: var(--secondary);
      color: var(--on-secondary);
    }
    div.targeted {
      background-color: var(--primary);
      color: var(--on-primary);
    }
  `,
})
export class DropDownItem {
  readonly optionID     = input.required<number>();
  readonly optionName   = input.required<string>();
  readonly isTargeted   = input.required<boolean>();
  readonly visibleRange = input.required<[number, number]>();

  readonly onClick      = output<number>();
  readonly scrollToItem = output<number>();

  readonly itemRef = viewChild<ElementRef<HTMLDivElement>>('item');

  constructor(){
    effect(() => {
      if (this.isTargeted() && this.isOutOfBounds())
        this.scrollToItem.emit(this.optionID());
    });
  }

  isOutOfBounds(): boolean {
    console.log(`Targeted ... ID: ${this.optionID()} | Range: ${this.visibleRange()[0]}|${this.visibleRange()[1]}`);
    return (this.optionID() < this.visibleRange()[0] ||
            this.optionID() >= this.visibleRange()[1]);
  }
}
