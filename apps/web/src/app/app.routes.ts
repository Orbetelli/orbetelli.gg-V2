import { Route } from '@angular/router';

const TITULO = 'Ricardo Orbetelli — A Jornada do Dev';

export const appRoutes: Route[] = [
  {
    path: '',
    pathMatch: 'full',
    title: TITULO,
    loadComponent: () => import('./pages/titulo/titulo.component').then((m) => m.TituloComponent),
  },
  {
    path: 'novo-jogo',
    title: TITULO,
    loadComponent: () => import('./pages/novo-jogo/novo-jogo.component').then((m) => m.NovoJogoComponent),
  },
  {
    path: 'visual',
    title: `Criar personagem · ${TITULO}`,
    loadComponent: () => import('./pages/visual/visual.component').then((m) => m.VisualComponent),
  },
  {
    path: 'mundo',
    title: `Reino do ABC · ${TITULO}`,
    loadComponent: () => import('./pages/mundo/mundo.component').then((m) => m.MundoComponent),
  },
  {
    path: 'menu',
    loadComponent: () => import('./pages/menu/menu.component').then((m) => m.MenuComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'missoes' },
      {
        path: 'status',
        title: `Status · ${TITULO}`,
        loadComponent: () => import('./pages/menu/status.component').then((m) => m.StatusComponent),
      },
      {
        path: 'equipamento',
        title: `Equipamento · ${TITULO}`,
        loadComponent: () => import('./pages/menu/equipamento.component').then((m) => m.EquipamentoComponent),
      },
      {
        path: 'missoes',
        title: `Missões · ${TITULO}`,
        loadComponent: () => import('./pages/menu/missoes.component').then((m) => m.MissoesComponent),
      },
      {
        path: 'missoes/:id',
        title: `Missões · ${TITULO}`,
        loadComponent: () => import('./pages/menu/missoes.component').then((m) => m.MissoesComponent),
      },
      {
        path: 'diario',
        title: `Diário · ${TITULO}`,
        loadComponent: () => import('./pages/menu/diario.component').then((m) => m.DiarioComponent),
      },
      {
        path: 'salvar',
        title: `Salvar jogo · ${TITULO}`,
        loadComponent: () => import('./pages/menu/salvar.component').then((m) => m.SalvarComponent),
      },
    ],
  },
  {
    path: 'rapido',
    title: 'Ricardo Orbetelli — Full Stack Developer',
    loadComponent: () => import('./pages/rapido/rapido.component').then((m) => m.RapidoComponent),
  },
  { path: '**', redirectTo: '' },
];
