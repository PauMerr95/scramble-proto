import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IconSettings } from '../icons/icon-settings';
import { IconFolder } from '../icons/folder';
import { IconSearchDB } from '../icons/db_search';
import { Navbar } from './navbar';
import { Component } from '@angular/core';

@Component({ selector: 'app-icon-settings', template: '', standalone: true}) class MockIconSettings {}
@Component({ selector: 'app-icon-folder', template: '', standalone: true}) class MockIconFolder {}
@Component({ selector: 'app-icon-db-search', template: '', standalone: true}) class MockIconSearchDB {}

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar],
    }).overrideComponent(Navbar, {
      remove: { imports: [IconSettings, IconFolder, IconSearchDB] },
      add:    { imports: [MockIconSettings, MockIconFolder, MockIconSearchDB] }
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
