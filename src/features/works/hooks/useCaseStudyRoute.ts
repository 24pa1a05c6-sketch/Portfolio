import { useCallback, useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/config/siteConfig';
import { WORKS_DATA, type ProjectId } from '../data/projects';

const VALID_IDS = new Set<string>(WORKS_DATA.projects.map((p) => p.id));

function readProjectFromUrl(): ProjectId | null {
  if (typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('project');
  return param && VALID_IDS.has(param) ? (param as ProjectId) : null;
}

function updateCanonicalMeta(urlValue: string | undefined) {
  if (!urlValue) return;
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = urlValue;

  let ogUrl = document.querySelector('meta[property="og:url"]') as HTMLMetaElement | null;
  if (!ogUrl) {
    ogUrl = document.createElement('meta');
    ogUrl.setAttribute('property', 'og:url');
    document.head.appendChild(ogUrl);
  }
  ogUrl.content = urlValue;
}

/**
 * Manages ?project=<id> case-study state via History API (pushState + popstate),
 * enabling deep-linking, browser Back/Forward navigation, and dynamic metadata
 * without disrupting the underlying 6-Act scroll tracking.
 */
export function useCaseStudyRoute() {
  const [activeProjectId, setActiveProjectId] = useState<ProjectId | null>(() =>
    readProjectFromUrl(),
  );

  useEffect(() => {
    const handlePopState = () => {
      setActiveProjectId(readProjectFromUrl());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');
    const baseUrl = SITE_CONFIG.siteUrl?.replace(/\/$/, '');

    if (!activeProjectId) {
      document.title = SITE_CONFIG.defaultTitle;
      if (metaDesc) metaDesc.setAttribute('content', SITE_CONFIG.defaultDescription);
      updateCanonicalMeta(baseUrl ? `${baseUrl}/` : undefined);
      return;
    }

    const project = WORKS_DATA.projects.find((item) => item.id === activeProjectId);
    if (!project) return;

    document.title = `${project.name} — Case Study | ${SITE_CONFIG.brand}`;
    if (metaDesc) {
      metaDesc.setAttribute('content', `${project.name}: ${project.description}`);
    }
    updateCanonicalMeta(baseUrl ? `${baseUrl}/?project=${project.id}` : undefined);
  }, [activeProjectId]);

  const openProject = useCallback((id: ProjectId) => {
    const url = new URL(window.location.href);
    url.searchParams.set('project', id);
    window.history.pushState({ projectId: id }, '', url.toString());
    setActiveProjectId(id);
    window.dispatchEvent(new Event('jdds:routechange'));
  }, []);

  const closeProject = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.delete('project');
    window.history.pushState({}, '', `${url.pathname}${url.hash}`);
    setActiveProjectId(null);
    window.dispatchEvent(new Event('jdds:routechange'));

    const worksEl = document.getElementById('works');
    if (worksEl && window.scrollY < 100) {
      worksEl.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, []);

  return {
    activeProjectId,
    openProject,
    closeProject,
  };
}
