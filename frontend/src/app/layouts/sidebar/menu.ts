import { MenuItem } from './menu.model';

export const MENU: MenuItem[] = [
    {
        id: 1,
        label: 'MENUITEMS.MENU.TEXT',
        isTitle: true
    },
    {
        id: 2,
        label: 'MENUITEMS.DASHBOARDS.TEXT',
        icon: 'bx-home-circle',
        subItems: [
            {
                id: 3,
                label: 'MENUITEMS.DASHBOARDS.LIST.DEFAULT',
                link: '/dashboard',
                parentId: 2
            }
        ]
    },
    {
        id: 4,
        label: 'MENUITEMS.PAGES.TEXT',
        isTitle: true
    },
    {
        id: 5,
        label: 'MENUITEMS.HISTORIQUE.TEXT',
        icon: 'bx-home-circle',
        link: '/solfege/historique',
    },
    {
        id: 6,
        label: 'MENUITEMS.SOLFEGE.TEXT',
        icon: 'bx-home-circle',
        link: '/solfege/audio-to-solfege',
    },
    {
        id: 7,
        label: 'MENUITEMS.LISTES.TEXT',
        icon: 'bx bx-music',
        link: '/solfege/listes-audio-separer',
    },
];

