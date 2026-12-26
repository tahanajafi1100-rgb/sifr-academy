import type { ComponentType } from 'react';
import { createHashRouter } from 'react-router';
import { nameEntries } from '../lib/place.ts';
import { ErrorPage, NotFound } from './ErrorPage.tsx';
import { Boot, Shell } from './Shell.tsx';

const page = (load: () => Promise<{ default: ComponentType }>) => async () => {
  const Component = (await load()).default;
  try {
    sessionStorage.removeItem('sifr.reloaded');
  } catch {
    /* storage blocked */
  }
  return { Component };
};

nameEntries();

/**
 * Hash routing (`/#/python/py-if`) on purpose: GitHub Pages serves plain files, so a clean path would
 * return a 404 when a learner refreshes or shares a deep link.
 */
export const router = createHashRouter([
  {
    element: <Shell />,
    errorElement: <ErrorPage />,
    HydrateFallback: Boot,
    children: [
      { index: true, lazy: page(() => import('../pages/Home.tsx')) },
      { path: 'fundamentals', lazy: page(() => import('../pages/Track.tsx')) },
      { path: 'python', lazy: page(() => import('../pages/Track.tsx')) },
      { path: 'java', lazy: page(() => import('../pages/Track.tsx')) },
      { path: 'compare', lazy: page(() => import('../pages/Compare.tsx')) },
      { path: 'playground', lazy: page(() => import('../pages/Playground.tsx')) },
      { path: 'projects', lazy: page(() => import('../pages/Projects.tsx')) },
      { path: 'projects/:id', lazy: page(() => import('../pages/Project.tsx')) },
      { path: 'dashboard', lazy: page(() => import('../pages/Dashboard.tsx')) },
      { path: 'search', lazy: page(() => import('../pages/Search.tsx')) },
      { path: 'references', lazy: page(() => import('../pages/References.tsx')) },
      { path: ':track/:id', lazy: page(() => import('../pages/Lesson.tsx')) },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
