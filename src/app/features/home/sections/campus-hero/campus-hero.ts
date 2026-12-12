import { NgOptimizedImage } from '@angular/common';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { hero } from '@mock/home.json';

@Component({
  selector: 'isi-campus-hero',
  imports: [Icon, RouterLink, NgOptimizedImage],
  templateUrl: './campus-hero.html',
  styleUrl: './campus-hero.css',
})
export class CampusHero {
  readonly hero = hero;
  readonly activeSlide = signal(0);
  readonly photos = [
    {
      src: hero.image,
      caption: 'Le campus',
      alt: 'Vue aérienne de la Faculté des Sciences Aïn Chock',
    },
    {
      src: 'assets/images/campus-walkway.png',
      caption: 'Les allées',
      alt: 'Allée entre les bâtiments du campus',
    },
    {
      src: 'assets/images/department.png',
      caption: 'Le département',
      alt: 'Entrée du département de mathématiques et informatique',
    },
  ];
  changeSlide(direction: number) {
    this.activeSlide.update(
      (index) => (index + direction + this.photos.length) % this.photos.length,
    );
  }
}
