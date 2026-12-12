import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { PageIntro } from '@shared/ui/page-intro/page-intro';
import { NextPage } from '@shared/ui/next-page/next-page';
import teachers from '@mock/teachers.json';
import { TeacherList } from './teacher-list/teacher-list';
import { LivingBoard } from './living-board/living-board';
import { lessons } from './living-board/lessons/lessons';

@Component({
  imports: [PageIntro, NextPage, Icon, RouterLink, TeacherList, LivingBoard],
  templateUrl: './teachers.html',
  styleUrl: './teachers.css',
})
export class Teachers {
  readonly coordinator = teachers.find((person) => person.coordinator)!;
  readonly coordinatorLesson = lessons[this.coordinator.id];
  readonly team = teachers.filter((person) => !person.coordinator);
}
