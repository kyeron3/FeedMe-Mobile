import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/// Holds the routed page. Every page renders inside this container, so page-independent
/// concerns (width, padding, and later things like a loading bar) live here in one place.
@Component({
  imports: [RouterOutlet],
  selector: 'fm-content-wrapper',
  styleUrl: './content-wrapper.scss',
  templateUrl: './content-wrapper.html',
})
export class ContentWrapper {}
