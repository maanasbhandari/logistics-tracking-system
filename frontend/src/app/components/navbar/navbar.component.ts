import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './navbar.component.html',
  styleUrls: []
})
export class NavbarComponent {
  searchTrackingNumber: string = '';

  constructor(private router: Router) {}

  onQuickTrack(): void {
    if (this.searchTrackingNumber && this.searchTrackingNumber.trim().length > 0) {
      const trk = this.searchTrackingNumber.trim();
      this.searchTrackingNumber = '';
      this.router.navigate(['/tracking', trk]);
    }
  }
}
