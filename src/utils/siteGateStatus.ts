export interface SiteGateStatus {
  checked: boolean;
  enabled: boolean;
  unlocked: boolean;
}

/** UI state only: server-side middleware remains the access-control boundary. */
export async function readSiteGateStatus(fetchStatus: typeof fetch = fetch): Promise<SiteGateStatus> {
  try {
    const response = await fetchStatus('/api/site-gate/status', {
      credentials: 'same-origin',
      cache: 'no-store',
    });
    if (!response.ok) throw new Error('Site access status unavailable');
    const data = await response.json();
    // Only an explicit, well-formed server response can disable or unlock the UI.
    if (typeof data?.enabled !== 'boolean' || typeof data?.unlocked !== 'boolean') {
      throw new Error('Invalid site access status');
    }
    return { checked: true, enabled: data.enabled, unlocked: data.unlocked };
  } catch {
    return { checked: true, enabled: true, unlocked: false };
  }
}
