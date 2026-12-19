import { Extension } from '@tiptap/core';
import { editorialIcons } from '../../editorial/icons';

// Keep icon identifiers in article HTML, never arbitrary inline styles or image URLs.
export const listIcons = Extension.create({
  name: 'listIcons',
  addGlobalAttributes() {
    return [
      {
        types: ['listItem'],
        attributes: {
          icon: {
            default: null,
            parseHTML: (element: HTMLElement) => {
              const icon = element.getAttribute('data-icon');
              return icon && editorialIcons.includes(icon) ? icon : null;
            },
            renderHTML: (attributes) =>
              editorialIcons.includes(attributes['icon'])
                ? { 'data-icon': attributes['icon'] }
                : {},
          },
        },
      },
    ];
  },
});
