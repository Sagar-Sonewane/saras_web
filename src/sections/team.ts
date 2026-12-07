import type { SiteContent } from '../content/site';
import type { DeviceInfo } from '../core/device';
import {
  destroyTeamSection,
  mountTeamSection,
} from '../components/team/TeamSection';

export interface TeamContext {
  device: DeviceInfo;
  content: SiteContent;
}

export function init(ctx: TeamContext): void {
  mountTeamSection(ctx);
}

export function destroy(): void {
  destroyTeamSection();
}
